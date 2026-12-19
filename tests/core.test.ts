import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { actionAvailability } from '../src/core/actions';
import { ageUp } from '../src/core/aging';
import { createCharacter } from '../src/core/character';
import { combatPower, fight, winChance } from '../src/core/combat';
import { canSign, contractPower, signContract } from '../src/core/contracts';
import { canApply } from '../src/core/careers';
import { generateDevil } from '../src/core/devils';
import { deathCause, dispatch, resolveDeath } from '../src/core/engine';
import { applyEvent, EVENTS } from '../src/core/events';
import { Rng } from '../src/core/rng';
import { score } from '../src/core/score';
import { applyDeltas, lifeStage, maxEnergy } from '../src/core/stats';
import type { ContractOffer, Devil, GameState } from '../src/core/types';
import { autoplay } from './helpers';
import { STAT_KEYS } from '../src/core/types';

const adult = (over: Partial<GameState> = {}): GameState => {
  const s = createCharacter(42);
  return { ...s, age: 25, energy: 3, education: 2, ...over, stats: { ...s.stats, health: 80, sanity: 80, strength: 50, smarts: 50, resolve: 50, ...(over.stats ?? {}) } };
};
const devil = (fear: number): Devil => ({ id: 'dx', concept: 'fear.test', fear, hp: 50, power: 8 + fear * 1.25 });

describe('rng', () => {
  it('is deterministic for a seed', () => {
    const a = new Rng(7), b = new Rng(7);
    for (let i = 0; i < 50; i++) assert.equal(a.next(), b.next());
  });
  it('int stays in range', () => {
    const r = new Rng(1);
    for (let i = 0; i < 1000; i++) {
      const v = r.int(3, 9);
      assert.ok(v >= 3 && v <= 9);
    }
  });
});

describe('character + stats', () => {
  it('creates a valid newborn', () => {
    const s = createCharacter(123);
    assert.equal(s.age, 0);
    assert.equal(s.species, 'human');
    for (const k of STAT_KEYS) assert.ok(s.stats[k] >= 0 && s.stats[k] <= 100);
    assert.ok(s.lifespan >= 68 && s.lifespan <= 88);
  });
  it('same seed gives same character', () => {
    assert.deepEqual(createCharacter(5), createCharacter(5));
  });
  it('applyDeltas clamps and reports real change', () => {
    const s = adult({ stats: { health: 95 } as GameState['stats'] });
    const r = applyDeltas(s, { stats: { health: 20 } });
    assert.equal(r.state.stats.health, 100);
    assert.equal(r.applied.stats?.health, 5);
  });
  it('life stages and energy', () => {
    assert.equal(lifeStage(2), 'infant');
    assert.equal(lifeStage(15), 'teen');
    assert.equal(lifeStage(70), 'elder');
    assert.equal(maxEnergy(0), 0);
    assert.equal(maxEnergy(30), 3);
  });
});

describe('aging', () => {
  it('ageUp increments age and refills energy', () => {
    const s = ageUp(adult({ energy: 0 }), new Rng(9));
    assert.equal(s.age, 26);
    assert.equal(s.energy, 3);
  });
  it('dispatch is deterministic', () => {
    let a = createCharacter(77), b = createCharacter(77);
    for (let i = 0; i < 30; i++) {
      a = autoplay(dispatch(a, { type: 'ageUp' }));
      b = autoplay(dispatch(b, { type: 'ageUp' }));
    }
    assert.deepEqual(a, b);
  });
  it('a full idle life eventually ends', () => {
    let s = createCharacter(2024);
    for (let i = 0; i < 200 && s.alive; i++) s = autoplay(dispatch(s, { type: 'ageUp' }));
    assert.equal(s.alive, false);
    assert.ok(s.causeOfDeath);
  });
  it('a scene blocks aging until resolved', () => {
    const s = { ...adult(), scene: { scenario: 'sighting', vars: { devil: 'fear.mirror' }, stage: 'main', phase: 'choice' as const, step: 0 }, devils: { 'fear.mirror': { status: 'free' as const, fear: 50 } } };
    assert.equal(dispatch(s, { type: 'ageUp' }), s);
  });
  it('hybrids lose blood yearly and starve', () => {
    const s = ageUp(adult({ species: 'hybrid', blood: 5 }), new Rng(3));
    assert.ok(s.log.some((l) => l.key === 'species.starving'));
  });
});

describe('actions', () => {
  it('blocks actions without energy', () => {
    assert.equal(actionAvailability(adult({ energy: 0 }), 'study').ok, false);
  });
  it('drinkBlood is non-human only', () => {
    assert.equal(actionAvailability(adult(), 'drinkBlood').reason, 'req.species');
    assert.equal(actionAvailability(adult({ species: 'fiend' }), 'drinkBlood').ok, true);
  });
  it('therapy needs money and costs it', () => {
    assert.equal(actionAvailability(adult({ money: 0 }), 'therapy').reason, 'req.money');
    const s = dispatch(adult({ money: 5000 }), { type: 'action', id: 'therapy' });
    assert.equal(s.money, 3500);
    assert.equal(s.energy, 2);
  });
  it('study raises smarts', () => {
    const before = adult();
    const s = dispatch(before, { type: 'action', id: 'study' });
    assert.ok(s.stats.smarts > before.stats.smarts);
  });
});

describe('contracts', () => {
  const offer = (payment: ContractOffer['payment'], fear = 50): ContractOffer => ({ devil: devil(fear), power: contractPower(fear), payment });

  it('requires minimum age', () => {
    assert.equal(canSign(adult({ age: 12 }), offer({ kind: 'sanity', amount: 5 })).reason, 'req.age');
  });
  it('lifespan payment shortens life', () => {
    const s0 = adult({ offers: [offer({ kind: 'lifespan', years: 10 })] });
    const s = signContract(s0, 0);
    assert.equal(s.lifespan, s0.lifespan - 10);
    assert.equal(s.contracts.length, 1);
    assert.equal(s.offers.length, 0);
  });
  it('body part payment removes the part and marks it paid', () => {
    const s = signContract(adult({ offers: [offer({ kind: 'bodyPart', part: 'leftEye' })] }), 0);
    assert.equal(s.bodyParts.leftEye, false);
    assert.equal(s.flags['paid:leftEye'], true);
  });
  it('contracts increase combat power', () => {
    const s0 = adult({ offers: [offer({ kind: 'sanity', amount: 1 }, 80)] });
    assert.ok(combatPower(signContract(s0, 0)) > combatPower(s0));
  });
  it('blood tithe drains health yearly', () => {
    const s = signContract(adult({ offers: [offer({ kind: 'bloodTithe', perYear: 6 })] }), 0);
    const next = ageUp(s, new Rng(1));
    assert.ok(next.log.some((l) => l.key === 'contract.tithe'));
  });
  it('lifespan contract death is attributed to the contract', () => {
    let s = signContract(adult({ offers: [offer({ kind: 'lifespan', years: 60 })] }), 0);
    s = { ...s, age: s.lifespan };
    assert.equal(deathCause(s), 'death.contract');
  });
});

describe('combat', () => {
  it('stronger player has better odds', () => {
    const weak = adult({ stats: { strength: 10, resolve: 10 } as GameState['stats'] });
    const strong = adult({ stats: { strength: 90, resolve: 90 } as GameState['stats'] });
    assert.ok(winChance(strong, devil(50)) > winChance(weak, devil(50)));
  });
  it('missing limbs reduce power, less for hybrids', () => {
    const noArms = { leftEye: true, rightEye: true, leftArm: false, rightArm: false, leftLeg: true, rightLeg: true, taste: true, hearing: true };
    const h = adult(), hm = adult({ bodyParts: noArms });
    const y = adult({ species: 'hybrid', blood: 0 }), ym = adult({ species: 'hybrid', blood: 0, bodyParts: noArms });
    const humanLoss = combatPower(hm) / combatPower(h);
    const hybridLoss = combatPower(ym) / combatPower(y);
    assert.ok(humanLoss < 1 && hybridLoss > humanLoss);
  });
  it('winning counts a kill and adds fear', () => {
    // a 1-fear devil vs a strong fighter: try seeds until a win
    let won: GameState | undefined;
    for (let seed = 0; seed < 20 && !won; seed++) {
      const s = fight(adult({ stats: { strength: 100, resolve: 100 } as GameState['stats'] }), devil(1), new Rng(seed), 'ambush');
      if (s.devilsSlain === 1) won = s;
    }
    assert.ok(won);
    assert.equal(won!.fearSlain, 1);
  });
  it('only hunters can hunt', () => {
    const s = dispatch(adult({ targets: [devil(10)] }), { type: 'hunt', index: 0 });
    assert.ok(s.log.at(-1)!.key === 'fail.hunt');
  });
  it('generated devils scale power with fear', () => {
    const r = new Rng(11);
    for (let i = 0; i < 100; i++) {
      const d = generateDevil(r, 'x');
      assert.ok(d.fear >= 1 && d.fear <= 100);
      assert.equal(d.power, Math.round(8 + d.fear * 1.25));
    }
  });
});

describe('careers', () => {
  it('public hunters need education unless scouted', () => {
    const s = adult({ education: 1, stats: { strength: 60, resolve: 60 } as GameState['stats'] });
    assert.equal(canApply(s, 'hunter_public').reason, 'req.education');
    assert.equal(canApply({ ...s, flags: { scouted: true } }, 'hunter_public').ok, true);
  });
  it('hiring sets track and spends energy', () => {
    const s = dispatch(adult(), { type: 'applyJob', track: 'civilian' });
    assert.equal(s.career.track, 'civilian');
    assert.equal(s.energy, 2);
  });
  it('salary is paid on age up', () => {
    const s = dispatch(adult(), { type: 'applyJob', track: 'civilian' });
    const n = ageUp({ ...s, money: 0 }, new Rng(4));
    assert.ok(n.money >= 18000 || n.log.some((l) => l.key.includes('tax') || l.key.includes('gamble')));
  });
});

describe('events, death, score', () => {
  it('every event key is unique and namespaced', () => {
    const keys = EVENTS.map((e) => e.key);
    assert.equal(new Set(keys).size, keys.length);
    for (const k of keys) assert.ok(k.startsWith('event.') || k.startsWith('scene.'));
  });
  it('devil heart fusion turns a human into a hybrid', () => {
    const e = EVENTS.find((x) => x.key === 'event.devil_heart')!;
    const s = applyEvent(adult({ stats: { health: 10 } as GameState['stats'] }), e, new Rng(1));
    assert.equal(s.species, 'hybrid');
    assert.equal(s.stats.health, 100);
  });
  it('zero sanity kills and never revives as fiend', () => {
    const s = resolveDeath(adult({ stats: { sanity: 0 } as GameState['stats'] }), new Rng(1));
    assert.equal(s.alive, false);
    assert.equal(s.causeOfDeath, 'death.sanity');
  });
  it('fiend revival happens at most once', () => {
    let revived = 0;
    for (let seed = 0; seed < 200; seed++) {
      const s = resolveDeath(adult({ stats: { health: 0 } as GameState['stats'] }), new Rng(seed));
      if (s.alive) {
        revived++;
        assert.equal(s.species, 'fiend');
        const again = resolveDeath({ ...s, stats: { ...s.stats, health: 0 } }, new Rng(seed));
        assert.equal(again.alive, false);
      }
    }
    assert.ok(revived > 10 && revived < 90);
  });
  it('score grows with age and kills', () => {
    const a = adult();
    assert.ok(score({ ...a, age: 50 }) > score(a));
    assert.ok(score({ ...a, fearSlain: 300 }) > score(a));
    assert.ok(score({ ...a, money: -99999 }) >= 0);
  });
  it('dead state ignores commands', () => {
    const dead = { ...adult(), alive: false };
    assert.equal(dispatch(dead, { type: 'ageUp' }), dead);
  });
});
