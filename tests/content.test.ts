import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { artFor, hasArt } from '../src/content/art';
import { isCardWorthy, NARRATIVE, narrate } from '../src/content/narrative';
import { STRINGS } from '../src/content/strings';
import { CONCEPTS } from '../src/core/devils';
import { EVENTS } from '../src/core/events';
import { TRACKS } from '../src/core/careers';
import { BODY_PARTS } from '../src/core/types';

/** Every key literal the engine can log, scraped from src/core so new keys can't slip by. */
function engineKeys(): string[] {
  const dir = 'src/core';
  const src = readdirSync(dir).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  const keys = new Set<string>();
  for (const m of src.matchAll(/'((?:event|action|career|contract|hunt|ambush|body|species|edu|death|fail|life)\.[a-z_]+)'/g)) keys.add(m[1]);
  for (const src of ['hunt', 'ambush']) for (const r of ['win', 'loss']) keys.add(`${src}.${r}`);
  keys.delete('species.hybrid'); // used as a ref, never logged as a key
  for (const k of [...keys]) if (k.startsWith('scene.')) keys.delete(k);
  return [...keys];
}

describe('content coverage', () => {
  const keys = engineKeys();

  it('finds a sensible number of keys', () => assert.ok(keys.length > 50));

  for (const k of keys) {
    it(`has text for ${k}`, () => {
      assert.ok(NARRATIVE[k], `missing narrative for ${k}`);
      assert.ok(NARRATIVE[k].text.length >= 1);
    });
  }

  it('card-worthy keys have their own illustration', () => {
    for (const k of keys.filter(isCardWorthy)) assert.ok(hasArt(k), `missing art spec for ${k}`);
  });

  it('every event in the table has text and art', () => {
    for (const e of EVENTS.filter((x) => !x.scene)) {
      assert.ok(NARRATIVE[e.key], e.key);
      assert.ok(hasArt(e.key), e.key);
    }
  });

  it('every devil concept, rank and body part has a name', () => {
    for (const c of CONCEPTS) assert.ok(STRINGS[c.key], c.key);
    for (const t of Object.values(TRACKS)) for (const r of t.ranks) assert.ok(STRINGS[r.key], r.key);
    for (const p of BODY_PARTS) assert.ok(STRINGS['part.' + p] && STRINGS['partName.' + p], p);
  });
});

describe('narrate', () => {
  it('fills every placeholder', () => {
    const samples = [
      { age: 30, key: 'contract.signed', ref: 'fear.fire|lifespan' },
      { age: 30, key: 'hunt.win', ref: 'fear.dogs' },
      { age: 30, key: 'ambush.win', ref: 'fear.mirror' },
      { age: 30, key: 'life.prison', ref: '12' },
      { age: 30, key: 'body.lost', ref: 'leftArm' },
      { age: 30, key: 'career.promoted', ref: 'rank.pub.3' },
      { age: 30, key: 'fail.action', ref: 'study|req.energy' },
      { age: 30, key: 'event.colleague_funeral', ref: 'buddy' },
    ];
    for (const e of samples) {
      for (let seed = 0; seed < 10; seed++) {
        const told = narrate(e, seed);
        const all = told.title + told.text;
        assert.ok(!/[{}]/.test(all), `unfilled placeholder in ${e.key}: ${all}`);
        assert.ok(!all.includes('???'), `missing var in ${e.key}: ${all}`);
        assert.ok(told.text.length > 0);
      }
    }
  });
  it('is stable for the same life and year', () => {
    const e = { age: 40, key: 'event.devil_sighting' };
    assert.deepEqual(narrate(e, 9), narrate(e, 9));
  });
  it('names people by id', () => {
    const told = narrate({ age: 1, key: 'event.colleague_funeral', ref: 'p7' }, 0, () => 'Sato Ren');
    assert.equal(told.title, 'Sato Ren is gone');
  });
  it('story entries keep their own prose', () => {
    assert.equal(narrate({ age: 1, key: 'story', title: 'T', text: 'X' }).text, 'X');
  });
});

describe('art', () => {
  it('returns balanced svg for every key and concept', () => {
    const keys = [...engineKeys(), 'death.unknown'];
    const refs = ['', ...CONCEPTS.map((c) => c.key)];
    for (const k of keys)
      for (const r of refs) {
        const svg = artFor(k, r, 3);
        assert.ok(svg.startsWith('<svg') && svg.trim().endsWith('</svg>'));
        assert.ok(!svg.includes('undefined') && !svg.includes('NaN'), `${k} ${r}`);
        const open = (svg.match(/<g[\s>]/g) ?? []).length;
        const close = (svg.match(/<\/g>/g) ?? []).length;
        assert.equal(open, close, `unbalanced <g> in ${k}`);
      }
  });
  it('is deterministic', () => assert.equal(artFor('hunt.win', 'fear.fire', 1), artFor('hunt.win', 'fear.fire', 1)));
});
