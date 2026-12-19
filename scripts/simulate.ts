/**
 * Balance harness: plays thousands of lives with simple bot strategies and prints
 * lifespan, score and cause-of-death stats. Run: npm run simulate [-- lives]
 */
import { actionAvailability } from '../src/core/actions';
import { canApply } from '../src/core/careers';
import { canSign } from '../src/core/contracts';
import { canHunt, winChance } from '../src/core/combat';
import { createCharacter } from '../src/core/character';
import { dispatch } from '../src/core/engine';
import { score } from '../src/core/score';
import type { ActionId, CareerTrack, GameState } from '../src/core/types';

type Bot = (s: GameState) => GameState;

const act = (s: GameState, id: ActionId) => (actionAvailability(s, id).ok ? dispatch(s, { type: 'action', id }) : s);
const job = (s: GameState, t: CareerTrack) => (canApply(s, t).ok ? dispatch(s, { type: 'applyJob', track: t }) : s);

function spend(s: GameState, choose: (s: GameState) => GameState): GameState {
  let guard = 10;
  while (s.alive && s.energy > 0 && guard-- > 0) {
    const n = choose(s);
    if (n.energy === s.energy && n.age === s.age) break; // nothing possible
    s = n;
  }
  return s;
}

function care(s: GameState): GameState | undefined {
  if (s.species !== 'human' && s.blood < 40) return act(s, 'drinkBlood');
  if (s.stats.sanity < 35 && s.money >= 1500) return act(s, 'therapy');
  if (s.stats.health < 45 || s.stats.sanity < 35) return act(s, 'rest');
  return undefined;
}

const bots: Record<string, Bot> = {
  idle: (s) => s,
  civilian: (s) =>
    spend(s, (x) => {
      const c = care(x);
      if (c && c !== x) return c;
      if (x.age < 18) return act(x, x.age % 2 ? 'study' : 'rest');
      if (x.career.track === 'none') {
        const j = job(x, 'civilian');
        if (j !== x) return j;
      }
      if (x.career.track !== 'none' && x.energy === 3) return act(x, 'work');
      return x.relationships.some((r) => r.alive) && x.energy === 1 ? act(x, 'socialize') : act(x, 'study');
    }),
  hunter: (s) =>
    spend(s, (x) => {
      const c = care(x);
      if (c && c !== x) return c;
      if (x.age < 18) return act(x, x.age < 10 ? 'study' : 'train');
      if (x.career.track === 'none' || x.career.track === 'civilian') {
        for (const t of ['hunter_public', 'hunter_private'] as const) {
          const j = job(x, t);
          if (j !== x) return j;
        }
      }
      // sign a contract when cheap-ish
      const oi = x.offers.findIndex((o) => canSign(x, o).ok && x.contracts.length < 2 && o.payment.kind !== 'bodyPart');
      if (oi >= 0) return dispatch(x, { type: 'signContract', index: oi });
      const ti = x.targets.findIndex((d) => canHunt(x, d).ok && winChance(x, d) > 0.65);
      if (ti >= 0 && x.stats.health > 50) return dispatch(x, { type: 'hunt', index: ti });
      return act(x, 'train');
    }),
  reckless: (s) =>
    spend(s, (x) => {
      if (x.species !== 'human' && x.blood < 30) return act(x, 'drinkBlood');
      if (x.age < 16) return act(x, 'train');
      if (x.career.track === 'none') {
        const j = job(x, 'hunter_private');
        if (j !== x) return j;
      }
      const oi = x.offers.findIndex((o) => canSign(x, o).ok);
      if (oi >= 0) return dispatch(x, { type: 'signContract', index: oi });
      const ti = x.targets.findIndex((d) => canHunt(x, d).ok);
      if (ti >= 0) return dispatch(x, { type: 'hunt', index: ti });
      return act(x, 'train');
    }),
};

function play(seed: number, bot: Bot): GameState {
  let s = createCharacter(seed);
  for (let y = 0; y < 300 && s.alive; y++) {
    s = bot(s);
    if (s.alive) s = dispatch(s, { type: 'ageUp' });
  }
  return s;
}

const N = Number(process.argv[2] ?? 2000);
const pct = (xs: number[], p: number) => xs[Math.min(xs.length - 1, Math.floor(xs.length * p))];
for (const [name, bot] of Object.entries(bots)) {
  const ages: number[] = [], scores: number[] = [], causes: Record<string, number> = {};
  let hybrids = 0, fiends = 0, kills = 0;
  for (let i = 0; i < N; i++) {
    const s = play(i * 7919 + 13, bot);
    ages.push(s.age);
    scores.push(score(s));
    causes[s.causeOfDeath ?? 'alive'] = (causes[s.causeOfDeath ?? 'alive'] ?? 0) + 1;
    if (s.flags.revived) fiends++;
    if (s.log.some((l) => l.key === 'event.devil_heart')) hybrids++;
    kills += s.devilsSlain;
  }
  ages.sort((a, b) => a - b);
  scores.sort((a, b) => a - b);
  const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
  console.log(`\n== ${name} (${N} lives)`);
  console.log(`age   avg ${avg(ages)}  p10 ${pct(ages, 0.1)}  p50 ${pct(ages, 0.5)}  p90 ${pct(ages, 0.9)}`);
  console.log(`score avg ${avg(scores)}  p50 ${pct(scores, 0.5)}  p90 ${pct(scores, 0.9)}  max ${scores.at(-1)}`);
  console.log(`kills/life ${(kills / N).toFixed(1)}  hybrid ${((100 * hybrids) / N).toFixed(1)}%  fiend ${((100 * fiends) / N).toFixed(1)}%`);
  console.log('deaths', Object.entries(causes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k.replace('death.', '')}:${((100 * v) / N).toFixed(0)}%`).join('  '));
}
