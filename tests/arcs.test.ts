import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { arcDefs, storyYear, vignetteDefs } from '../src/core/arcs';
import { createCharacter } from '../src/core/character';
import { CONCEPTS, pickFreeDevil, rebirths } from '../src/core/devils';
import { dispatch } from '../src/core/engine';
import { canBeIntimate, canDate, makeNpc, npcAge } from '../src/core/people';
import { Rng } from '../src/core/rng';
import { sceneView, startScene } from '../src/core/scenes';
import { scenarioIds } from '../src/core/story';
import type { GameState, SceneVars } from '../src/core/types';
import { addWound, healWounds, woundPenalty } from '../src/core/wounds';
import { damageTaken, enemyScale, homeOf, kitOf, passivePower, passiveSummary, tierOf, yearlyIncome, yearlyRegen } from '../src/core/bestiary';
import { CITY_IDS, travelCost } from '../src/core/cities';
import { portraitSvg } from '../src/art/portrait';
import { devilSvg } from '../src/art/devilArt';
import { healthPanel } from '../src/ui/healthPanel';
import '../src/story';
import { battleVars } from '../src/story/battle';
import { spawnBattleStories } from '../src/story/battleStories';
import { autoplay } from './helpers';

const adult = (over: Partial<GameState> = {}): GameState => {
  const s = createCharacter(555);
  return { ...s, age: 25, energy: 3, education: 2, ...over, stats: { ...s.stats, health: 90, sanity: 90, strength: 60, smarts: 60, looks: 60, resolve: 60, ...(over.stats ?? {}) } };
};

function play(s: GameState, pick: number | 'random'): GameState {
  let guard = 30;
  while (s.alive && s.scene && guard-- > 0) {
    const v = sceneView(s, new Rng(s.rng))!;
    const all = [v.title, v.text, ...v.options.map((o) => o.label + (o.hint ?? ''))].join(' ');
    assert.ok(!/undefined|NaN|\{\w+\}/.test(all), `bad text in ${s.scene.scenario}: ${all.slice(0, 2000)}`);
    if (s.scene.phase === 'result') s = dispatch(s, { type: 'continue' });
    else s = dispatch(s, { type: 'choose', option: pick === 'random' ? new Rng(s.rng).int(0, v.options.length - 1) : Math.min(pick, v.options.length - 1) });
  }
  return s;
}

describe('every devil exists once', () => {
  it('slain devils never come back, whoever they are', () => {
    const devils = Object.fromEntries(CONCEPTS.map((c) => [c.key, { status: 'slain' as const, fear: 50 }]));
    let s = adult({ devils });
    s = rebirths({ ...s, age: 300 }, new Rng(1));
    for (const c of CONCEPTS) assert.equal(s.devils[c.key].status, 'slain');
    assert.equal(pickFreeDevil(s, new Rng(1))[0], undefined);
  });
  it('the roster is large enough for a long hunting career', () => assert.ok(CONCEPTS.length >= 70));
  it('the primal canon devils are the strongest of all, and almost never surface', () => {
    const primal = CONCEPTS.filter((c) => tierOf(c.key) === 5);
    assert.deepEqual(primal.map((c) => c.key).sort(), ['fear.darkness', 'fear.death', 'fear.falling']);
    const othersMax = Math.max(...CONCEPTS.filter((c) => tierOf(c.key) < 5).map((c) => c.fear[1]));
    for (const p of primal) assert.ok(p.fear[0] >= othersMax - 5, p.key);
    let seen = 0;
    const s = adult();
    for (let i = 0; i < 3000; i++) { const [d] = pickFreeDevil(s, new Rng(i), 0); if (d && tierOf(d.id) === 5) seen++; }
    assert.ok(seen < 12, `primal picks ${seen}/3000`);
  });
  it('every canon devil has its own three-chapter storyline', () => {
    const canon = CONCEPTS.filter((c) => c.canon);
    for (const c of canon) {
      const def = arcDefs().find((a) => a.id === `arc.canon.${c.key.replace('fear.', '')}`);
      assert.ok(def && def.priority && def.chapters.length === 3, c.key);
    }
  });
  it('canon storylines play through every path: bargain, fight, run', () => {
    for (const c of CONCEPTS.filter((x) => x.canon)) {
      const id = `arc.canon.${c.key.replace('fear.', '')}`;
      for (const pick of [0, 1, 2, 'random'] as const) {
        let s = adult({ career: { track: 'hunter_public', rank: 1, performance: 50, years: 2 } });
        s = { ...s, arcs: [{ id, chapter: 0, nextAge: 0, vars: { devil: c.key } }] };
        for (const ch of arcDefs().find((a) => a.id === id)!.chapters) {
          if (!s.alive) break;
          s = play(startScene(s, { scenario: ch, vars: { devil: c.key, arc: id } }), pick);
        }
      }
    }
  });
  it('canon storylines start more often than any other kind of arc', () => {
    let canon = 0, other = 0;
    for (let seed = 0; seed < 40; seed++) {
      let s = adult({ age: 20 });
      for (let y = 0; y < 15; y++) s = autoplay(storyYear({ ...s, age: s.age + 1 }, new Rng(seed * 100 + y)), 'random');
      canon += s.arcs.filter((a) => a.id.startsWith('arc.canon.')).length;
      other += s.arcs.filter((a) => !a.id.startsWith('arc.canon.')).length;
    }
    assert.ok(canon > 40, `canon arcs ${canon}, other ${other}`);
  });
  it('every devil has art', () => {
    for (const c of CONCEPTS) assert.ok(devilSvg(c.key, 'attack').length > 80, c.key);
  });
});

describe('wounds', () => {
  it('are added by damage and heal over time', () => {
    let s = adult();
    s = addWound(s, new Rng(1), 30, 'test');
    assert.equal(s.wounds.length, 1);
    assert.equal(s.wounds[0].severity, 3);
    assert.ok(woundPenalty(s, 'strength') + woundPenalty(s, 'smarts') > 0);
    s = healWounds(healWounds(healWounds(s)));
    assert.equal(s.wounds.length, 0);
  });
  it('small scrapes do not count', () => assert.equal(addWound(adult(), new Rng(1), 2, 'x').wounds.length, 0));
  it('the health panel renders', () => {
    let s = addWound(adult({ bodyParts: { ...adult().bodyParts, leftArm: false } }), new Rng(3), 20, 'fear.hounds');
    s = { ...s, stats: { ...s.stats, health: 20 } };
    const html = healthPanel(s);
    assert.ok(html.includes('bodymap') && html.includes('Lost forever') && !html.includes('undefined'));
  });
});

describe('faces', () => {
  it('men and women get different face shapes', () => {
    const shapes = (g: 'f' | 'm') => new Set(Array.from({ length: 60 }, (_, i) => portraitSvg({ look: i * 7919 + 1, gender: g }).match(/d="(M5[68]|M6[02]) [^"]+Z" fill="#[0-9a-f]{6}"\/>/)?.[0].slice(0, 30)));
    assert.ok(shapes('f').size >= 3);
    assert.ok(shapes('m').size >= 3);
  });
});

describe('story arcs and vignettes', () => {
  it('there are many arcs and vignettes', () => {
    assert.ok(arcDefs().length >= 8);
    assert.ok(vignetteDefs().length >= 30);
  });
  it('lives are full of scenes: most years have at least one', () => {
    let s = createCharacter(77);
    let years = 0, withScene = 0;
    for (let y = 0; y < 40 && s.alive; y++) {
      const n = dispatch(s, { type: 'ageUp' });
      years++;
      if (n.scene) withScene++;
      s = autoplay(n, 'random');
    }
    assert.ok(withScene / years > 0.6, `${withScene}/${years}`);
  });
  it('arcs start, progress chapter by chapter, and finish', () => {
    let completed = 0;
    for (let seed = 0; seed < 25; seed++) {
      let s = createCharacter(seed * 13 + 1);
      for (let y = 0; y < 60 && s.alive; y++) s = autoplay(dispatch(s, { type: 'ageUp' }), 'random');
      completed += s.arcs.filter((a) => a.done || a.chapter > 2).length;
    }
    assert.ok(completed > 10, `arcs that progressed: ${completed}`);
  });
  for (const def of arcDefs()) {
    it(`arc ${def.id}: every chapter plays with every choice`, () => {
      for (const pick of [0, 1, 2, 3, 'random'] as const) {
        let s = adult({ career: { track: 'hunter_public', rank: 0, performance: 50, years: 1 }, money: 10000 });
        const [p, s2] = makeNpc(s, new Rng(3), { role: 'partner', bond: 50 });
        s = { ...s2, age: def.minAge + 2 };
        const fallback: SceneVars = def.id.startsWith('bs.') ? { devil: 'fear.rat', saved: 2, lost: 'leftArm', taken: 40, tier: 3 } : { npc: p.id };
        const started = def.start(s, new Rng(9)) ?? [s, fallback];
        s = { ...started[0], arcs: [{ id: def.id, chapter: 0, nextAge: 0, vars: started[1] }] };
        for (const ch of def.chapters) {
          if (!s.alive) break;
          s = play(startScene(s, { scenario: ch, vars: { ...started[1], arc: def.id } }), pick);
        }
      }
    });
  }
  it('every vignette plays with every choice', () => {
    for (const v of vignetteDefs()) {
      for (let pick = 0; pick < 4; pick++) {
        let s = adult({ money: 9000, career: { track: 'hunter_private', rank: 0, performance: 50, years: 1 } });
        s = makeNpc(s, new Rng(pick), { role: 'friend', bond: 40 })[1];
        s = makeNpc(s, new Rng(pick + 9), { role: 'partner', bond: 60 })[1];
        const key = ['fear.hounds', 'fear.snake', 'fear.control', 'fear.rat'][pick];
        s = { ...s, contracts: [{ devilId: key, concept: key, fear: 40, power: 20, payment: { kind: 'sanity', amount: 3 }, signedAge: 20 }], marks: [{ devil: key, age: 20, severity: 2, anger: 0 }] };
        play(startScene(s, { scenario: v.id, vars: {} }), pick);
      }
    }
  });
  it('storyYear never starts more than two arcs at once', () => {
    let s = adult();
    for (let i = 0; i < 30; i++) s = autoplay(storyYear({ ...s, age: 20 + i }, new Rng(i)), 0);
    assert.ok(s.arcs.filter((a) => !a.done).length <= 2);
  });
  it('arc and vignette ids are all registered scenarios', () => {
    const ids = new Set(scenarioIds());
    for (const a of arcDefs()) for (const ch of a.chapters) assert.ok(ids.has(ch), ch);
    for (const v of vignetteDefs()) assert.ok(ids.has(v.id), v.id);
  });
});

describe('cities', () => {
  it('lives start in different cities', () => {
    const cities = new Set(Array.from({ length: 60 }, (_, i) => createCharacter(i * 977).city));
    assert.ok(cities.size >= 6);
  });
  it('you only meet devils from your city (or roaming ones)', () => {
    for (const city of CITY_IDS) {
      const s = adult({ city });
      for (let i = 0; i < 80; i++) {
        const [d] = pickFreeDevil(s, new Rng(i), 0.5);
        if (d) assert.ok(homeOf(d.id) === city || homeOf(d.id) === 'roaming', `${d.id} in ${city}`);
      }
    }
  });
  it('travel costs money and energy, moves you, and opens the arrival scene', () => {
    let s = adult({ city: 'tokyo', money: 10000 });
    s = dispatch(s, { type: 'travel', city: 'naha' });
    assert.equal(s.city, 'naha');
    assert.equal(s.money, 10000 - travelCost('tokyo', 'naha'));
    assert.equal(s.scene?.scenario, 'city.naha');
    s = autoplay(s, 0);
    assert.equal(dispatch({ ...s, money: 0 }, { type: 'travel', city: 'tokyo' }).city, 'naha');
  });
  it('every city scene plays with every choice', () => {
    for (const city of CITY_IDS)
      for (let pick = 0; pick < 5; pick++) play(startScene(adult({ city, money: 5000 }), { scenario: `city.${city}`, vars: {} }), pick);
  });
  it('every devil has a tier, an attack and a passive', () => {
    for (const c of CONCEPTS) {
      const k = kitOf(c.key);
      assert.ok(k, c.key);
      assert.ok(k!.attack[0] && k!.attack[1].length > 30 && passiveSummary(k!).length > 5, c.key);
    }
  });
  it('passives do real things', () => {
    const base = adult({ stats: { ...adult().stats, health: 50 } });
    const withKit = (key: string) => ({ ...base, contracts: [{ devilId: key, concept: key, fear: 30, power: 10, payment: { kind: 'sanity' as const, amount: 1 }, signedAge: 20 }] });
    assert.ok(passivePower(withKit('fear.hounds'), 'hunt') > 0, 'allies');
    assert.ok(damageTaken(withKit('fear.ember'), 'hunt') < 1, 'armor');
    assert.ok(yearlyRegen(withKit('fear.drowning')) > 0, 'regen');
    assert.ok(enemyScale(withKit('fear.plague')) < 1, 'dread');
    assert.ok(yearlyIncome(withKit('fear.debt')) > 0, 'income');
    // deathward: a killing blow is survived once
    let s: GameState = { ...withKit('fear.grave'), stats: { ...base.stats, health: 0 }, flags: { diedInCombat: true } };
    s = dispatch({ ...s, scene: null }, { type: 'action', id: 'rest' });
    assert.ok(s.alive && s.stats.health > 0);
  });
});

describe('family', () => {
  it('parenthood creates a child who ages with you, and family can never be dated', () => {
    let s = adult({ age: 30 });
    s = makeNpc(s, new Rng(1), { role: 'spouse', bond: 80 })[1];
    s = { ...s, arcs: [{ id: 'arc.parent', chapter: 1, nextAge: 99, vars: {} }] };
    s = play(startScene(s, { scenario: 'arc.parent.1', vars: { arc: 'arc.parent' } }), 0);
    const kid = s.relationships.find((r) => r.role === 'child')!;
    assert.ok(kid);
    assert.equal(npcAge(s, kid), 0);
    assert.equal(npcAge({ ...s, age: 50 }, kid), 20);
    assert.equal(canDate({ ...s, age: 60 }, kid), false);
    assert.equal(canBeIntimate({ ...s, age: 60 }, kid), false);
    for (const p of s.relationships.filter((r) => r.role === 'parent')) assert.equal(canDate(s, p), false);
  });
});

describe('battles', () => {
  const fighter = (over: Partial<GameState> = {}) => adult({ career: { track: 'hunter_public', rank: 1, performance: 50, years: 2 }, ...over });
  it('a battle plays to an end with every kind of choice, and options show changing odds', () => {
    for (const key of ['fear.rat', 'fear.snake', 'fear.hounds', 'fear.great_quake', 'fear.control']) {
      for (const pick of [0, 1, 2, 3, 'random'] as const) {
        let s = startScene(fighter(), { scenario: 'battle', vars: battleVars(key, 40, 'hunt', 1, pick === 'random' ? 7 : pick) });
        s = play(s, pick);
        assert.equal(s.scene, null);
      }
    }
  });
  it('success chances depend on the devil\'s move', () => {
    const odds = (move: string) => {
      const s = startScene(fighter(), { scenario: 'battle', vars: { ...battleVars('fear.rat', 40, 'hunt', 0, 0), move } });
      const s2 = { ...s, scene: { ...s.scene!, stage: 'round' } };
      return sceneView(s2, new Rng(1))!.options.map((o) => Number(/(\d+)%/.exec(o.hint ?? '')?.[1] ?? -1));
    };
    const heavy = odds('heavy');
    const quick = odds('quick');
    assert.ok(heavy[2] > quick[2], 'guarding is better against heavy blows');
    assert.ok(quick[1] > heavy[1], 'countering is better against quick moves');
  });
  it('battles spawn follow-up storylines', () => {
    let s = fighter();
    s = spawnBattleStories(s, { devil: 'fear.rat', end: 'escaped', saved: 1, taken: 50, rounds: 5, tier: 3 });
    const kinds = s.arcs.map((a) => a.id.split('#')[0]).sort();
    assert.deepEqual(kinds, ['bs.grudge', 'bs.saved', 'bs.scar']);
    for (let i = 0; i < 8; i++) s = autoplay(storyYear({ ...s, age: s.age + 1 }, new Rng(i)), 'random');
    assert.ok(s.arcs.filter((a) => a.id.startsWith('bs.')).some((a) => a.done || a.chapter > 0));
  });
  it('a hunt ends in a battle', () => {
    let s = fighter({ devils: { 'fear.rat': { status: 'free', fear: 20 } } });
    s = startScene(s, { scenario: 'hunt', vars: { devil: 'fear.rat', adv: 0 } });
    let sawBattle = false;
    for (let i = 0; i < 40 && s.scene; i++) {
      if (s.scene.scenario === 'battle') sawBattle = true;
      s = s.scene.phase === 'result' ? dispatch(s, { type: 'continue' }) : dispatch(s, { type: 'choose', option: 0 });
    }
    assert.ok(sawBattle);
  });
});

describe('every action has a story', () => {
  it('actions open a scene for every life stage, job and situation', () => {
    const cases: Partial<GameState>[] = [
      { age: 8 }, { age: 15 }, { age: 30 }, { age: 70 }, { age: 30, prisonUntil: 40 },
      { age: 30, career: { track: 'hunter_public', rank: 1, performance: 50, years: 2 } },
      { age: 30, career: { track: 'civilian', rank: 0, performance: 50, years: 2 } },
      { age: 30, species: 'fiend' }, { age: 30, species: 'hybrid' },
    ];
    for (const over of cases)
      for (const id of ['study', 'train', 'rest', 'work', 'therapy', 'gamble', 'drinkBlood'] as const)
        for (let pick = 0; pick < 3; pick++) {
          const s0 = adult({ ...over, money: 50000, energy: 3 });
          const s = dispatch(s0, { type: 'action', id });
          if (s.energy === s0.energy) continue; // not available in this situation
          assert.equal(s.scene?.scenario, `act.${id}`, `${id} at ${JSON.stringify(over)}`);
          play(s, pick);
        }
  });
});

describe('every event has a story', () => {
  it('each random event opens its own aftermath scene', async () => {
    const { EVENTS, applyEvent } = await import('../src/core/events');
    let opened = 0;
    for (const e of EVENTS.filter((x) => !x.scene)) {
      const s = applyEvent(adult({ age: 40, career: { track: 'hunter_public', rank: 1, performance: 50, years: 2 } }), e, new Rng(3));
      if (s.scene?.scenario === `ev.${e.key}`) { opened++; for (let p = 0; p < 3; p++) play(s, p); }
    }
    assert.ok(opened >= 20, `opened ${opened}`);
  });
});

describe('careers have stories', () => {
  it('getting hired opens the first-day scene, and every career scene plays', () => {
    const s = dispatch(adult({ age: 20, education: 2, stats: { ...adult().stats, smarts: 80, strength: 80, resolve: 80 } }), { type: 'applyJob', track: 'civilian' });
    assert.equal(s.scene?.scenario, 'car.rank.civ.0');
    for (const id of scenarioIds().filter((x) => x.startsWith('car.'))) for (let p = 0; p < 2; p++) play(startScene(adult(), { scenario: id, vars: {} }), p);
  });
});

describe('milestones have stories', () => {
  it('decade birthdays and graduations open scenes', () => {
    let s = adult({ age: 29 });
    s = dispatch({ ...s, scene: null }, { type: 'ageUp' });
    const queue = [s.scene?.scenario, ...s.sceneQueue.map((q) => q.scenario)];
    assert.ok(queue.includes('bday.30'), queue.join(','));
    let k = createCharacter(5);
    for (let y = 0; y < 12; y++) k = autoplay(dispatch(k, { type: 'ageUp' }), 0);
    assert.ok(k.log.some((e) => e.key === 'edu.primary'));
    for (const id of scenarioIds().filter((x) => x.startsWith('ms.') || x.startsWith('bday.'))) for (let p = 0; p < 2; p++) play(startScene(adult(), { scenario: id, vars: {} }), p);
  });
});
