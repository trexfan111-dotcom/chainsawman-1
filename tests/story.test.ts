import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEVIL_KEYS, devilSvg } from '../src/art/devilArt';
import { portraitSvg } from '../src/art/portrait';
import { sceneSvg } from '../src/art/scene';
import { createCharacter } from '../src/core/character';
import { canHunt } from '../src/core/combat';
import { releaseAll, signOffer } from '../src/core/contracts';
import { CONCEPTS, devilFrom, isCanon, pickFreeDevil, rebirths } from '../src/core/devils';
import { dispatch } from '../src/core/engine';
import { FAMILY_NAMES, GIVEN_NAMES, PET_NAMES } from '../src/core/names';
import { makeNpc, murder } from '../src/core/people';
import { Rng } from '../src/core/rng';
import { sceneView, startScene } from '../src/core/scenes';
import { scenarioIds } from '../src/core/story';
import type { GameState, RelationRole } from '../src/core/types';
import { STRINGS } from '../src/content/strings';
import { DEVIL_STORIES } from '../src/story';
import { autoplay } from './helpers';

const adult = (over: Partial<GameState> = {}): GameState => {
  const s = createCharacter(99);
  return { ...s, age: 25, energy: 3, education: 2, ...over, stats: { ...s.stats, health: 90, sanity: 90, strength: 60, smarts: 60, looks: 60, resolve: 60, ...(over.stats ?? {}) } };
};
const hunter = (over: Partial<GameState> = {}) => adult({ career: { track: 'hunter_private', rank: 0, performance: 50, years: 1 }, ...over });

function withNpc(s: GameState, role: RelationRole, bond: number, ageOffset = 0): [string, GameState] {
  const [n, s2] = makeNpc(s, new Rng(5), { role, bond, ageOffset });
  return [n.id, s2];
}

/** Every visible text of a scene view must be real prose. */
function assertClean(s: GameState) {
  const v = sceneView(s, new Rng(s.rng));
  if (!v) return;
  const all = [v.title, v.text, ...v.options.map((o) => o.label + (o.hint ?? ''))].join(' ');
  assert.ok(!/undefined|NaN|\{\w+\}/.test(all), `bad text: ${all.slice(0, 200)}`);
  assert.ok(v.text.length > 10);
}

function playScene(s: GameState, pick: number | 'random'): GameState {
  let guard = 20;
  while (s.alive && s.scene && guard-- > 0) {
    assertClean(s);
    if (s.scene.phase === 'result') s = dispatch(s, { type: 'continue' });
    else {
      const v = sceneView(s, new Rng(s.rng))!;
      assert.ok(v.options.length >= 1, `no options in ${s.scene.scenario}/${s.scene.stage}`);
      const i = pick === 'random' ? new Rng(s.rng).int(0, v.options.length - 1) : Math.min(pick, v.options.length - 1);
      s = dispatch(s, { type: 'choose', option: i });
    }
  }
  return s;
}

describe('the contracted-devil bug fix', () => {
  it('you cannot hunt a devil you are contracted to', () => {
    const key = 'fear.ember';
    let s = hunter({ devils: { [key]: { status: 'free', fear: 50 } } });
    const d = devilFrom(key, 50);
    s = signOffer(s, { devil: d, power: 20, payment: { kind: 'sanity', amount: 1 } });
    assert.equal(s.devils[key].status, 'contracted');
    assert.equal(canHunt({ ...s, targets: [d] }, d).reason, 'req.contracted');
    const after = dispatch({ ...s, targets: [d] }, { type: 'hunt', index: 0 });
    assert.equal(after.scene, null);
    assert.equal(after.log.at(-1)!.key, 'fail.hunt');
  });
  it('contracted devils never appear as hunt targets or new offers', () => {
    let s = hunter();
    for (const c of CONCEPTS.slice(0, 8)) s = signOffer({ ...s, devils: { ...s.devils, [c.key]: { status: 'free', fear: c.fear[0] } } }, { devil: devilFrom(c.key, c.fear[0]), power: 5, payment: { kind: 'sanity', amount: 0 } });
    s = { ...s, stats: { ...s.stats, sanity: 100, health: 100 }, lifespan: 500 };
    const bound = new Set(s.contracts.map((c) => c.devilId));
    for (let i = 0; i < 40 && s.alive; i++) {
      s = autoplay(dispatch(s, { type: 'ageUp' }));
      s = { ...s, stats: { ...s.stats, sanity: 100, health: 100 } };
      for (const t of s.targets) assert.ok(!bound.has(t.id) || !s.contracts.some((c) => c.devilId === t.id), `${t.id} is contracted but targetable`);
      for (const o of s.offers) assert.ok(!s.contracts.some((c) => c.devilId === o.devil.id));
    }
  });
  it('a slain devil stays dead forever', () => {
    let s = hunter({ stats: { strength: 100, resolve: 100 } as GameState['stats'], devils: { 'fear.rat': { status: 'free', fear: 5 } } });
    s = { ...s, targets: [devilFrom('fear.rat', 5)] };
    s = dispatch(s, { type: 'hunt', index: 0 });
    for (let i = 0; i < 10 && s.scene; i++) s = playScene(s, 0);
    if (s.devils['fear.rat'].status === 'slain') assert.equal(s.devils['fear.rat'].returnsAt, undefined);
  });
});

describe('canon devils', () => {
  it('surface often enough to matter, but most encounters are still original devils', () => {
    let canon = 0;
    const s = adult();
    for (let i = 0; i < 2000; i++) {
      const [d] = pickFreeDevil(s, new Rng(i), 0);
      if (d && isCanon(d.id)) canon++;
    }
    assert.ok(canon > 150 && canon < 500, `canon picks ${canon}/2000`);
  });
  it('are never drawn: their art is a censor block', () => {
    for (const c of CONCEPTS.filter((x) => x.canon)) assert.ok(devilSvg(c.key, 'idle').includes('CENSORED'));
    for (const c of CONCEPTS.filter((x) => !x.canon)) assert.ok(!devilSvg(c.key, 'idle').includes('CENSORED'));
  });
  it('a canon contract is kept for good, even through death and fiend revival', () => {
    let s = adult({ devils: { 'fear.control': { status: 'free', fear: 99 }, 'fear.rat': { status: 'free', fear: 10 } } });
    s = signOffer(s, { devil: devilFrom('fear.control', 99), power: 50, payment: { kind: 'memories', amount: 1 } });
    s = signOffer(s, { devil: devilFrom('fear.rat', 10), power: 5, payment: { kind: 'memories', amount: 1 } });
    const after = releaseAll(s);
    assert.deepEqual(after.contracts.map((c) => c.devilId), ['fear.control']);
    assert.equal(after.devils['fear.control'].status, 'contracted');
    assert.equal(after.devils['fear.rat'].status, 'free');
  });
  it('there is only ever one of each devil, and a slain canon devil never returns', () => {
    let s = adult({ devils: { 'fear.war': { status: 'slain', fear: 95 } } });
    for (let i = 0; i < 2000; i++) {
      const [d] = pickFreeDevil(s, new Rng(i), 1);
      assert.notEqual(d?.id, 'fear.war');
    }
    s = rebirths({ ...s, age: 200 }, new Rng(1));
    assert.equal(s.devils['fear.war'].status, 'slain');
  });
  it('a contracted canon devil is never offered or hunted again', () => {
    let s = hunter({ devils: { 'fear.gun': { status: 'free', fear: 95 } } });
    s = signOffer(s, { devil: devilFrom('fear.gun', 95), power: 50, payment: { kind: 'sanity', amount: 1 } });
    for (let i = 0; i < 2000; i++) assert.notEqual(pickFreeDevil(s, new Rng(i), 1)[0]?.id, 'fear.gun');
  });
});

describe('names', () => {
  it('player and every person get Japanese names', () => {
    const fam = new Set<string>(FAMILY_NAMES);
    const giv = new Set<string>([...GIVEN_NAMES.f, ...GIVEN_NAMES.m]);
    for (let seed = 0; seed < 40; seed++) {
      let s = createCharacter(seed);
      assert.ok(fam.has(s.family) && giv.has(s.given), `${s.family} ${s.given}`);
      for (let y = 0; y < 30 && s.alive; y++) s = autoplay(dispatch(s, { type: 'ageUp' }), 0);
      for (const r of s.relationships) {
        if (r.role === 'devil_companion') assert.ok((PET_NAMES as readonly string[]).includes(r.given));
        else assert.ok(fam.has(r.family) && giv.has(r.given), `${r.family} ${r.given}`);
      }
    }
  });
  it('parents share the player family name', () => {
    const s = createCharacter(3);
    for (const p of s.relationships.filter((r) => r.role === 'parent')) assert.equal(p.family, s.family);
  });
});

describe('devil content', () => {
  it('all devils (originals, minor and every canon devil) have a story, a name, and art', () => {
    assert.equal(CONCEPTS.filter((c) => c.canon).length, 33);
    assert.equal(CONCEPTS.filter((c) => c.canon).length, 33);
    for (const c of CONCEPTS) {
      assert.ok(DEVIL_STORIES[c.key], `story ${c.key}`);
      assert.ok(STRINGS[c.key], `name ${c.key}`);
      assert.ok(DEVIL_KEYS.includes(c.key), `art ${c.key}`);
      const st = DEVIL_STORIES[c.key];
      assert.equal(st.hunt.length, 3);
      for (const stage of st.hunt) assert.equal(stage.opts.length, 3);
      for (const pose of ['idle', 'attack', 'hurt', 'dead', 'hidden', 'offer'] as const) assert.ok(devilSvg(c.key, pose).length > 100);
    }
  });
  it('hunt texts are unique per devil', () => {
    const texts = CONCEPTS.map((c) => DEVIL_STORIES[c.key].hunt[0].text);
    assert.equal(new Set(texts).size, texts.length);
  });
});

describe('scene fuzzing', () => {
  for (const c of CONCEPTS) {
    it(`every scenario plays through for ${c.key}`, () => {
      for (const scenario of ['sighting', 'contract', 'hunt', 'ambush']) {
        for (const pick of [0, 1, 2, 3, 'random'] as const) {
          let s = hunter({ devils: { [c.key]: { status: 'free', fear: c.fear[1] } }, seed: pick === 'random' ? 7 : pick, rng: 1234 + (pick === 'random' ? 9 : pick) });
          const [, s2] = withNpc(s, 'rival', -80);
          s = startScene(s2, { scenario, vars: { devil: c.key, adv: 0 } });
          s = playScene(s, pick);
          assert.ok(!s.alive || s.scene === null || s.sceneQueue.length >= 0);
        }
      }
    });
  }

  const REL: [string, RelationRole, number][] = [
    ['rel.interact', 'friend', 50], ['rel.interact', 'partner', 70], ['rel.interact', 'spouse', 80], ['rel.interact', 'rival', -70], ['rel.interact', 'parent', 60],
    ['rel.companion', 'devil_companion', 50], ['rel.confession', 'friend', 70], ['rel.date_night', 'partner', 60], ['rel.betrayal', 'partner', 20],
    ['rel.proposal', 'partner', 80], ['rel.rival_attack', 'rival', -80], ['rel.parent_talk', 'parent', 50], ['rel.jealousy', 'partner', 50],
  ];
  for (const [scenario, role, bond] of REL) {
    it(`${scenario} (${role}) plays through every option`, () => {
      for (let pick = 0; pick < 10; pick++) {
        let s = adult({ rng: 77 + pick });
        const [id, s2] = withNpc(s, role, bond);
        const [other, s3] = withNpc(s2, 'friend', 40);
        s = startScene(s3, { scenario, vars: { npc: id, other } });
        playScene(s, pick);
      }
    });
  }
  it('rel.meet and rel.rival_insult work with strangers', () => {
    for (const scenario of ['rel.meet', 'rel.rival_insult']) {
      for (let pick = 0; pick < 4; pick++) {
        const s = startScene(adult(), { scenario, vars: { sgiven: 'Yui', sfamily: 'Sato', sgender: 'f', slook: 42, soffset: 1, romance: 1 } });
        const out = playScene(s, pick);
        if (scenario === 'rel.meet' && pick < 3) assert.ok(out.relationships.some((r) => r.given === 'Yui'));
        if (scenario === 'rel.rival_insult' && pick === 2) assert.ok(out.relationships.some((r) => r.given === 'Yui' && r.role === 'rival'));
      }
    }
  });
  it('every registered scenario is covered by the fuzz', () => {
    const isArcOrVig = (id: string) => id.startsWith('ms.') || id.startsWith('bday.') || id.startsWith('car.') || id.startsWith('ev.') || id.startsWith('act.') || id === 'battle' || id.startsWith('bs.') || id.startsWith('arc.') || id.startsWith('vig.') || id.startsWith('saga.') || id.startsWith('city.') || id.startsWith('life.') || id.startsWith('cityarc.') || id.startsWith('local.');
    const covered = new Set(['sighting', 'contract', 'hunt', 'ambush', 'rel.meet', 'rel.rival_insult', ...REL.map((r) => r[0]), 'demand', 'pursuit', 'captive', 'deathbed', 'rogue.ambush', 'rogue.heist', 'division.assign', 'division.mission', 'exp.first_kill', 'exp.near_death', 'exp.academy']);
    for (const id of scenarioIds()) assert.ok(covered.has(id) || isArcOrVig(id), `${id} not fuzzed`);
  });
});

describe('relationships, intimacy, murder', () => {
  it('intimacy is adults-only for both people', () => {
    const optionsFor = (playerAge: number, offset: number) => {
      let s = adult({ age: playerAge });
      const [id, s2] = withNpc(s, 'partner', 80, offset);
      s = startScene(s2, { scenario: 'rel.interact', vars: { npc: id } });
      return sceneView(s, new Rng(1))!.options.map((o) => o.label);
    };
    assert.ok(optionsFor(25, 0).includes('Spend the night together'));
    assert.ok(!optionsFor(17, 0).includes('Spend the night together'));
    assert.ok(!optionsFor(18, -1).includes('Spend the night together'));
  });
  it('murder kills, and getting caught means prison', () => {
    let caught = 0, free = 0;
    for (let seed = 0; seed < 100; seed++) {
      const [id, s] = withNpc(adult(), 'rival', -80);
      const r = murder(s, new Rng(seed), id);
      assert.equal(r.state.relationships.find((x) => x.id === id)!.alive, false);
      if (r.caught) {
        caught++;
        assert.ok(r.state.prisonUntil! > r.state.age);
      } else free++;
    }
    assert.ok(caught > 10 && free > 10);
  });
  it('prison blocks hunting, jobs and contracts', () => {
    const s = hunter({ prisonUntil: 40, targets: [devilFrom('fear.rat', 5)] });
    assert.equal(canHunt(s, s.targets[0]).reason, 'req.prison');
    assert.equal(dispatch(s, { type: 'applyJob', track: 'civilian' }).career.track, 'hunter_private');
  });
  it('offering a rival to a devil kills them and binds the devil', () => {
    let s = adult({ devils: { 'fear.mirror': { status: 'free', fear: 50 } } });
    const [id, s2] = withNpc(s, 'rival', -90);
    s = startScene(s2, { scenario: 'contract', vars: { devil: 'fear.mirror' } });
    const labels = sceneView(s, new Rng(1))!.options.map((o) => o.label);
    const i = labels.findIndex((l) => l.startsWith('Offer') && l.includes('life'));
    assert.ok(i >= 0, labels.join(' | '));
    s = dispatch(s, { type: 'choose', option: i });
    assert.equal(s.relationships.find((r) => r.id === id)!.alive, false);
    assert.equal(s.devils['fear.mirror'].status, 'contracted');
  });
});

describe('art', () => {
  it('portraits and scenes render without errors', () => {
    const s = adult();
    for (let i = 0; i < 30; i++) {
      const svg = portraitSvg({ look: i * 31337, gender: i % 2 ? 'm' : 'f', mood: (['happy', 'angry', 'dead', 'love'] as const)[i % 4] });
      assert.ok(svg.startsWith('<svg') && !svg.includes('NaN') && !svg.includes('undefined'));
    }
    for (const bg of ['alley', 'bedroom', 'void', 'nonexistent']) {
      const svg = sceneSvg({ bg, devil: 'fear.grave', pose: 'attack', actors: [{ id: 'player', mood: 'scared' }, { id: s.relationships[0].id }], fx: ['claws', 'hearts', 'fade', 'cuffs'] }, s);
      assert.ok(!svg.includes('NaN') && !svg.includes('undefined'));
    }
  });
});
