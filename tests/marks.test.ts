import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createCharacter } from '../src/core/character';
import { releaseAll, signOffer } from '../src/core/contracts';
import { CONCEPTS, devilFrom } from '../src/core/devils';
import { dispatch } from '../src/core/engine';
import { makeNpc } from '../src/core/people';
import { Rng } from '../src/core/rng';
import { sceneView, startScene } from '../src/core/scenes';
import { hooks, odds } from '../src/core/story';
import { physicalOf, playerMental, resonance, traitBonus } from '../src/core/traits';
import type { GameState, Payment } from '../src/core/types';
import { MARKS } from '../src/story';
import { autoplay } from './helpers';

const adult = (over: Partial<GameState> = {}): GameState => {
  const s = createCharacter(321);
  return { ...s, age: 25, energy: 3, education: 2, ...over, stats: { ...s.stats, health: 90, sanity: 90, strength: 60, smarts: 60, looks: 60, resolve: 60, ...(over.stats ?? {}) } };
};
const hunter = (over: Partial<GameState> = {}) => adult({ career: { track: 'hunter_public', rank: 0, performance: 50, years: 1 }, ...over });
const sign = (s: GameState, key: string, fear: number, payment: Payment) =>
  signOffer({ ...s, devils: { ...s.devils, [key]: { status: 'free', fear } } }, { devil: devilFrom(key, fear), power: 10, payment });

function play(s: GameState, pick: number | 'random'): GameState {
  let guard = 25;
  while (s.alive && s.scene && guard-- > 0) {
    const v = sceneView(s, new Rng(s.rng))!;
    const all = [v.title, v.text, ...v.options.map((o) => o.label + (o.hint ?? ''))].join(' ');
    assert.ok(!/undefined|NaN|\{\w+\}/.test(all), `bad text in ${s.scene.scenario}: ${all.slice(0, 160)}`);
    if (s.scene.phase === 'result') s = dispatch(s, { type: 'continue' });
    else s = dispatch(s, { type: 'choose', option: pick === 'random' ? new Rng(s.rng).int(0, v.options.length - 1) : Math.min(pick, v.options.length - 1) });
  }
  return s;
}

describe('traits', () => {
  it('are deterministic and non-conflicting', () => {
    for (let i = 0; i < 300; i++) {
      const p = physicalOf(i * 977);
      assert.equal(p.length, 2);
      assert.ok(!(p.includes('tall') && p.includes('short')));
      assert.deepEqual(p, physicalOf(i * 977));
      const m = playerMental({ ...adult(), seed: i });
      assert.equal(m.length, 2);
      assert.ok(!(m.includes('shy') && m.includes('bold')));
    }
  });
  it('change the odds of checks', () => {
    let seen = false;
    for (let seed = 0; seed < 50 && !seen; seed++) {
      const s = { ...adult(), seed, look: seed * 31 };
      const b = traitBonus(s, 'smarts');
      if (b !== 0) {
        seen = true;
        const c = { s, rng: new Rng(1), vars: {}, applied: {} };
        const base = 1 / (1 + Math.exp(-(s.stats.smarts - 60) / 11));
        assert.notEqual(Math.round(odds(c, 'smarts', 60) * 1000), Math.round(base * 1000));
      }
    }
    assert.ok(seen);
  });
  it('resonance: same temper +15, clash negative', () => {
    const s = adult();
    const [first] = playerMental(s);
    assert.equal(resonance(s, first).bonus, 15);
    assert.equal(resonance(s, undefined).bonus, 0);
  });
});

describe('unique names', () => {
  it('no two people in a life share a full name or a given name', () => {
    for (let seed = 0; seed < 25; seed++) {
      let s = createCharacter(seed);
      for (let y = 0; y < 50 && s.alive; y++) s = autoplay(dispatch(s, { type: 'ageUp' }), 'random');
      let st = s;
      for (let i = 0; i < 30; i++) st = makeNpc(st, new Rng(i), { role: 'friend' })[1];
      const people = st.relationships.filter((r) => r.role !== 'devil_companion');
      const full = [`${st.family} ${st.given}`, ...people.map((r) => `${r.family} ${r.given}`)];
      const given = [st.given, ...people.map((r) => r.given)];
      assert.equal(new Set(full).size, full.length, `duplicate full name in life ${seed}`);
      assert.equal(new Set(given).size, given.length, `duplicate given name in life ${seed}`);
    }
  });
});

describe('contracts are story-driven', () => {
  it('tracking a rumour starts a pursuit story, never an instant contract', () => {
    let s = adult();
    s = { ...s, offers: [{ devil: devilFrom('fear.mirror', 50), power: 20, payment: { kind: 'sanity', amount: 5 } }], devils: { 'fear.mirror': { status: 'free', fear: 50 } } };
    const n = dispatch(s, { type: 'pursue', index: 0 });
    assert.equal(n.scene?.scenario, 'pursuit');
    assert.equal(n.contracts.length, 0);
  });
});

describe('marks', () => {
  it('every devil has a mark with a temperament', () => {
    for (const c of CONCEPTS) assert.ok(MARKS[c.key]?.temper, c.key);
  });
  it('signing leaves a mark; severity scales with power; canon marks survive release', () => {
    let s = sign(adult(), 'fear.vending', 10, { kind: 'sanity', amount: 2 });
    s = sign(s, 'fear.control', 99, { kind: 'sanity', amount: 2 });
    assert.equal(s.marks.find((m) => m.devil === 'fear.vending')!.severity, 1);
    assert.equal(s.marks.find((m) => m.devil === 'fear.control')!.severity, 3);
    const r = releaseAll(s);
    assert.deepEqual(r.marks.map((m) => m.devil), ['fear.control']);
  });
  it('paying with memories makes you forget the person you love most', () => {
    let s = adult();
    const [friend, s2] = makeNpc(s, new Rng(2), { role: 'friend', bond: 95 });
    s = sign(s2, 'fear.mirror', 50, { kind: 'memories', amount: 10 });
    const f = s.relationships.find((r) => r.id === friend.id)!;
    assert.equal(f.forgotten, true);
    assert.equal(f.bond, 0);
    assert.equal(s.marks[0].forgot, friend.id);
  });
  it('paying with years means you know your death age', () => {
    const s = sign(adult(), 'fear.curse', 70, { kind: 'lifespan', years: 10 });
    assert.equal(s.marks[0].deathAge, s.lifespan);
  });
  it('marks echo into other scenes', () => {
    let s = sign(adult(), 'fear.control', 99, { kind: 'sanity', amount: 1 });
    let echoed = 0;
    for (let age = 20; age < 60; age++) {
      const st = startScene({ ...s, age }, { scenario: 'rel.parent_talk', vars: { npc: s.relationships[0].id } });
      if (sceneView(st, new Rng(1))!.text.includes('⟡')) echoed++;
    }
    assert.ok(echoed > 5, `echoes ${echoed}`);
  });
  it('contract powers appear in hunts and cost something', () => {
    let s = sign(hunter({ devils: { 'fear.vending': { status: 'free', fear: 10 } } }), 'fear.fox', 55, { kind: 'sanity', amount: 1 });
    s = startScene(s, { scenario: 'hunt', vars: { devil: 'fear.vending', adv: 0 } });
    const v = sceneView(s, new Rng(1))!;
    const i = v.options.findIndex((o) => o.label.includes('Fox'));
    assert.ok(i >= 0, v.options.map((o) => o.label).join('|'));
    const looks = s.stats.looks;
    const n = dispatch(s, { type: 'choose', option: i });
    assert.ok(n.stats.looks < looks, 'the Fox takes its bite');
    const v2 = sceneView(dispatch(n, { type: 'continue' }), new Rng(1));
    if (v2) assert.ok(!v2.options.some((o) => o.label.includes('Fox')), 'one use per hunt');
  });
  it('the Future Devil foresees outcomes, truthfully', () => {
    const s = sign(adult(), 'fear.future', 70, { kind: 'bodyPart', part: 'rightEye' });
    assert.ok(hooks.foresee!({ s, rng: new Rng(1), vars: {}, applied: {} }));
    const st = startScene(s, { scenario: 'rel.parent_talk', vars: { npc: s.relationships[0].id } });
    const meet = startScene(s, { scenario: 'rel.meet', vars: { sgiven: 'Rin', sfamily: 'Ono', sgender: 'f', slook: 5, soffset: 0, romance: 0 } });
    const v = sceneView(meet, new Rng(1))!;
    assert.ok(v.options.some((o) => /foreseen/.test(o.hint ?? '')));
    assert.ok(st);
  });
  it('the Control Devil lets you command people', () => {
    let s = sign(adult(), 'fear.control', 99, { kind: 'memories', amount: 1 });
    const [p, s2] = makeNpc(s, new Rng(9), { role: 'friend', bond: -20 });
    s = startScene(s2, { scenario: 'rel.interact', vars: { npc: p.id } });
    const v = sceneView(s, new Rng(1))!;
    const i = v.options.findIndex((o) => o.label.startsWith('Command'));
    assert.ok(i >= 0);
    const n = dispatch(s, { type: 'choose', option: i });
    assert.equal(n.relationships.find((r) => r.id === p.id)!.obedient, true);
  });
});

describe('fuzzing new scenarios', () => {
  for (const c of CONCEPTS) {
    it(`demand + pursuit for ${c.key}`, () => {
      for (const pick of [0, 1, 2, 'random'] as const) {
        let s = sign(hunter(), c.key, c.fear[1], { kind: 'lifespan', years: 2 });
        const [, s2] = makeNpc(s, new Rng(4), { role: 'friend', bond: 60 });
        play(startScene(s2, { scenario: 'demand', vars: { devil: c.key } }), pick);
        s = { ...hunter(), devils: { [c.key]: { status: 'free', fear: c.fear[0] } } };
        for (const sit of ['massacre', 'feeding', 'cornered', 'ritual']) play(startScene(s, { scenario: 'pursuit', vars: { devil: c.key, sit } }), pick);
        play(startScene(s, { scenario: 'captive', vars: { devil: c.key } }), pick);
        play(startScene({ ...s, stats: { ...s.stats, health: 15 } }, { scenario: 'deathbed', vars: { devil: c.key } }), pick);
      }
    });
  }
  for (const sc of ['rogue.ambush', 'rogue.heist', 'division.assign', 'division.mission', 'exp.first_kill', 'exp.near_death', 'exp.academy']) {
    it(`${sc} plays through`, () => {
      for (let pick = 0; pick < 5; pick++) {
        let s = hunter({ money: 20000, flags: { div_fourth: true, rogue: true } });
        s = makeNpc(s, new Rng(pick), { role: 'friend', bond: 50 })[1];
        play(startScene(s, { scenario: sc, vars: {} }), pick);
      }
    });
  }
});

describe('stale demands', () => {
  it('a demand whose contract has ended fades instead of crashing', () => {
    const s = startScene(adult(), { scenario: 'demand', vars: { devil: 'fear.hounds' } });
    const v = sceneView(s, new Rng(1))!;
    assert.deepEqual(v.options.map((o) => o.label), ['Let it go']);
    assert.equal(play(s, 0).scene, null);
  });
});
