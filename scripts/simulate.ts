/**
 * Balance harness: plays thousands of lives with bot strategies (including how they
 * answer scenes) and prints lifespan, score and cause-of-death stats.
 * Run: npm run simulate [-- lives]
 */
import { actionAvailability } from '../src/core/actions';
import { canApply } from '../src/core/careers';
import { canSign } from '../src/core/contracts';
import { canHunt, winChance } from '../src/core/combat';
import { createCharacter } from '../src/core/character';
import { dispatch } from '../src/core/engine';
import { Rng } from '../src/core/rng';
import { sceneView } from '../src/core/scenes';
import { score } from '../src/core/score';
import type { ActionId, CareerTrack, GameState } from '../src/core/types';

type Bot = { year: (s: GameState) => GameState; scene: (s: GameState, labels: string[], hints: string[]) => number };

const act = (s: GameState, id: ActionId) => (actionAvailability(s, id).ok ? dispatch(s, { type: 'action', id }) : s);
const job = (s: GameState, t: CareerTrack) => (canApply(s, t).ok ? dispatch(s, { type: 'applyJob', track: t }) : s);
const pct = (h: string) => Number(/(\d+)%/.exec(h)?.[1] ?? 0);
const idx = (labels: string[], re: RegExp, fallback = 0) => {
  const i = labels.findIndex((l) => re.test(l));
  return i >= 0 ? i : fallback;
};

function resolveScenes(s: GameState, bot: Bot): GameState {
  let guard = 30;
  while (s.alive && s.scene && guard-- > 0) {
    if (s.scene.phase === 'result') s = dispatch(s, { type: 'continue' });
    else {
      const v = sceneView(s, new Rng(s.rng))!;
      s = dispatch(s, { type: 'choose', option: bot.scene(s, v.options.map((o) => o.label), v.options.map((o) => o.hint ?? '')) });
    }
  }
  return s;
}

function spend(s: GameState, bot: Bot, choose: (s: GameState) => GameState): GameState {
  let guard = 10;
  while (s.alive && s.energy > 0 && guard-- > 0) {
    const n = resolveScenes(choose(s), bot);
    if (n.energy === s.energy && n.age === s.age) break;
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

/** A careful human-like player: safe options, best odds in hunts. */
function carefulScene(s: GameState, labels: string[], hints: string[]): number {
  const sc = s.scene!.scenario;
  if (sc === 'hunt') {
    let best = 0;
    hints.forEach((h, i) => { if (!/Ends the hunt/.test(h) && pct(h) > pct(hints[best])) best = i; });
    if (s.stats.health < 35) return idx(hints, /Ends the hunt/, best);
    return best;
  }
  if (sc === 'battle') {
    if (labels.length === 1) return 0;
    if (s.stats.health < 28) { const r = idx(labels, /^Break off/, -1); if (r >= 0) return r; }
    let best = 0;
    hints.forEach((h, i) => { if (!/ends the fight|Lets it live|may listen/.test(h) && pct(h) > pct(hints[best])) best = i; });
    return best;
  }
  if (sc === 'contract') return idx(labels, /Refuse/);
  if (sc === 'pursuit' || sc === 'captive') return idx(labels, /Back away|Do as you are told|Ask around/, 0);
  if (sc === 'deathbed') return idx(labels, /Call the person|Refuse/, 0);
  if (sc === 'demand') return 0;
  if (sc.startsWith('rogue')) return idx(labels, /Pay them|Talk|Back out|Ditch/, 0);
  if (sc === 'ambush') return idx(labels, /^Run/);
  if (sc === 'sighting') return 1;
  return idx(labels, /Spend time|Introduce|Listen|Say you feel|Calmly|Forgive|Yes!|Let it go|Run|Feed|Play|A fancy|Stay in/, 0);
}

const bots: Record<string, Bot> = {
  idle: { year: (s) => s, scene: () => 0 },
  civilian: {
    scene: carefulScene,
    year: (s) =>
      spend(s, bots.civilian, (x) => {
        const c = care(x);
        if (c && c !== x) return c;
        if (x.age < 18) return act(x, x.age % 2 ? 'study' : 'rest');
        if (x.career.track === 'none') {
          const j = job(x, 'civilian');
          if (j !== x) return j;
        }
        if (x.career.track !== 'none' && x.energy === 3) return act(x, 'work');
        const friend = x.relationships.find((r) => r.alive && r.bond > 0);
        if (friend && x.energy === 1) return dispatch(x, { type: 'interact', id: friend.id });
        return act(x, 'study');
      }),
  },
  hunter: {
    scene: (s, labels, hints) => {
      if (s.scene!.scenario === 'contract') {
        const ok = s.contracts.length < 2 && !/body part|your (left|right)/i.test(sceneView(s, new Rng(1))!.text);
        return ok ? idx(labels, /Accept/, idx(labels, /Refuse/)) : idx(labels, /Refuse/);
      }
      if (s.scene!.scenario === 'ambush') return 0;
      if (s.scene!.scenario === 'pursuit') return 0;
      if (s.scene!.scenario === 'sighting') return 0;
      return carefulScene(s, labels, hints);
    },
    year: (s) =>
      spend(s, bots.hunter, (x) => {
        const c = care(x);
        if (c && c !== x) return c;
        if (x.age < 18) return act(x, x.age < 10 ? 'study' : 'train');
        if (x.career.track === 'none' || x.career.track === 'civilian') {
          for (const t of ['hunter_public', 'hunter_private'] as const) {
            const j = job(x, t);
            if (j !== x) return j;
          }
        }
        const oi = x.offers.findIndex((o) => canSign(x, o).ok && x.contracts.length < 2 && o.payment.kind !== 'bodyPart');
        if (oi >= 0) return dispatch(x, { type: 'pursue', index: oi });
        const ti = x.targets.findIndex((d) => canHunt(x, d).ok && winChance(x, d) > 0.55);
        if (ti >= 0 && x.stats.health > 50) return dispatch(x, { type: 'hunt', index: ti });
        return act(x, 'train');
      }),
  },
  reckless: {
    scene: (s, labels) => (s.scene!.scenario === 'contract' ? idx(labels, /Accept/) : s.scene!.scenario === 'rel.interact' ? idx(labels, /Kill/) : 0),
    year: (s) =>
      spend(s, bots.reckless, (x) => {
        if (x.species !== 'human' && x.blood < 30) return act(x, 'drinkBlood');
        if (x.age < 16) return act(x, 'train');
        if (x.career.track === 'none') {
          const j = job(x, 'hunter_private');
          if (j !== x) return j;
        }
        const oi = x.offers.findIndex((o) => canSign(x, o).ok);
        if (oi >= 0) return dispatch(x, { type: 'pursue', index: oi });
        const ti = x.targets.findIndex((d) => canHunt(x, d).ok);
        if (ti >= 0) return dispatch(x, { type: 'hunt', index: ti });
        return act(x, 'train');
      }),
  },
};

function play(seed: number, bot: Bot): GameState {
  let s = createCharacter(seed);
  for (let y = 0; y < 300 && s.alive; y++) {
    s = resolveScenes(s, bot);
    s = bot.year(s);
    s = resolveScenes(s, bot);
    if (s.alive) s = resolveScenes(dispatch(s, { type: 'ageUp' }), bot);
  }
  return s;
}

const N = Number(process.argv[2] ?? 1000);
const q = (xs: number[], p: number) => xs[Math.min(xs.length - 1, Math.floor(xs.length * p))];
for (const [name, bot] of Object.entries(bots)) {
  const ages: number[] = [], scores: number[] = [], causes: Record<string, number> = {};
  let fiends = 0, hybrids = 0, kills = 0, murders = 0, prison = 0, married = 0;
  for (let i = 0; i < N; i++) {
    const s = play(i * 7919 + 13, bot);
    ages.push(s.age);
    scores.push(score(s));
    causes[s.causeOfDeath ?? 'alive'] = (causes[s.causeOfDeath ?? 'alive'] ?? 0) + 1;
    if (s.flags.revived) fiends++;
    if (s.log.some((l) => l.key === 'event.devil_heart')) hybrids++;
    kills += s.devilsSlain;
    murders += s.counters.murders ?? 0;
    if (s.flags.criminalRecord) prison++;
    if (s.relationships.some((r) => r.role === 'spouse')) married++;
  }
  ages.sort((a, b) => a - b);
  scores.sort((a, b) => a - b);
  const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
  const P = (n: number) => `${((100 * n) / N).toFixed(0)}%`;
  console.log(`\n== ${name} (${N} lives)`);
  console.log(`age   avg ${avg(ages)}  p10 ${q(ages, 0.1)}  p50 ${q(ages, 0.5)}  p90 ${q(ages, 0.9)}`);
  console.log(`score avg ${avg(scores)}  p50 ${q(scores, 0.5)}  p90 ${q(scores, 0.9)}  max ${scores.at(-1)}`);
  console.log(`kills/life ${(kills / N).toFixed(1)}  hybrid ${P(hybrids)}  fiend ${P(fiends)}  married ${P(married)}  murders/life ${(murders / N).toFixed(2)}  jailed ${P(prison)}`);
  console.log('deaths', Object.entries(causes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k.replace('death.', '')}:${P(v)}`).join('  '));
}
