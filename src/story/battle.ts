/**
 * Battles: round-by-round fights against a devil.
 *
 * Each round the devil telegraphs a move (heavy, quick, trick, swarm, or its signature
 * attack). Every option's chance of success shifts with that move: guard against heavy
 * blows, counter quick ones, wait out tricks, use the terrain against swarms. You can call
 * your own devils, shield bystanders, run, spare a beaten devil, or bargain with it.
 *
 * How the battle went spawns follow-up storylines (see battleStories.ts): a devil that
 * escaped wounded comes back, one you spared repays you, people you saved find you, and
 * bad wounds and famous kills have stories of their own.
 */
import { kitOf, TIER_STRIKE, tierOf, damageTaken, enemyScale } from '../core/bestiary';
import { applyLoss, applyWin } from '../core/combat';
import { devilFrom, setDevil } from '../core/devils';
import { check, gain, hintFor, num, register, setVar, type Ctx, type Option, type Outcome, type Scenario } from '../core/story';
import type { ArtSpec, Devil, Pose } from '../core/types';
import { t } from '../content/strings';
import { MINOR_DEVILS, type Body } from './devils/roster2';
import { DEVIL_STORIES } from './devilScenes';
import { MARKS } from './marks';
import { spawnBattleStories } from './battleStories';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type MoveType = 'heavy' | 'quick' | 'trick' | 'swarm' | 'signature';
const BODY_OF: Record<string, Body> = Object.fromEntries(MINOR_DEVILS.map((d) => [d.key, d.body]));
const ORIGINAL_BODY: Record<string, Body> = {
  'fear.hounds': 'beast', 'fear.needles': 'object', 'fear.vertigo': 'humanoid', 'fear.drowning': 'blob', 'fear.mirror': 'humanoid', 'fear.ember': 'floating',
  'fear.plague': 'swarm', 'fear.tremor': 'beast', 'fear.air_raid': 'object', 'fear.grave': 'blob', 'fear.blackout': 'floating',
  'fear.bat': 'bird', 'fear.leech': 'serpent', 'fear.snake': 'serpent', 'fear.shark': 'beast', 'fear.spider': 'insect', 'fear.zombie': 'swarm', 'fear.typhoon': 'floating',
  'fear.fox': 'beast', 'fear.tomato': 'blob', 'fear.sea_cucumber': 'blob', 'fear.eternity': 'object', 'fear.darkness': 'floating',
};
const bodyOf = (key: string): Body => BODY_OF[key] ?? ORIGINAL_BODY[key] ?? 'humanoid';

const MOVES: Record<Body, [MoveType, string][]> = {
  beast: [['heavy', 'rears up to crush you under its whole weight'], ['quick', 'lunges for your throat'], ['trick', 'circles behind you, feinting left and right']],
  swarm: [['swarm', 'surges forward to engulf you'], ['quick', 'splits apart and strikes from three sides at once'], ['trick', 'scatters and vanishes into the cracks']],
  insect: [['quick', 'strikes with a blur of legs'], ['heavy', 'rears its stinger back for one huge blow'], ['trick', 'skitters up onto the ceiling above you']],
  bird: [['quick', 'dives straight at your eyes'], ['heavy', 'slams down on you from above'], ['trick', 'vanishes into the glare of the lights']],
  serpent: [['heavy', 'coils itself to crush you'], ['quick', 'strikes like a whip'], ['trick', 'sinks out of sight, waiting']],
  blob: [['heavy', 'rolls over everything in its path'], ['swarm', 'spreads out to swallow the ground under you'], ['trick', 'splits into pieces that crawl apart']],
  floating: [['trick', 'flickers, and is suddenly behind you'], ['quick', 'lashes out from the air'], ['heavy', 'gathers itself into a storm']],
  humanoid: [['quick', 'closes the distance in a blink'], ['heavy', 'winds up a killing blow'], ['trick', 'smiles and waits for you to move first']],
  object: [['heavy', 'comes down like a falling building'], ['quick', 'whips a cable at your head'], ['trick', 'goes perfectly, horribly still']],
};

/** How each move changes the difficulty of each option (negative = easier). */
const MOD: Record<MoveType, { strike: number; counter: number; guard: number; terrain: number }> = {
  heavy: { strike: 12, counter: 4, guard: -14, terrain: 0 },
  quick: { strike: 4, counter: -14, guard: 8, terrain: 4 },
  trick: { strike: 8, counter: 12, guard: -10, terrain: 0 },
  swarm: { strike: 10, counter: 6, guard: 4, terrain: -16 },
  signature: { strike: 14, counter: 8, guard: -6, terrain: 2 },
};
const HIT: Record<MoveType, number> = { heavy: 1.35, quick: 0.9, trick: 1, swarm: 1.1, signature: 1.6 };

const BYSTANDERS = [
  'A woman is trapped under an overturned car right in its path.',
  'A schoolboy is frozen in a doorway, too scared to run.',
  'An old man has fallen on the pavement behind you.',
  'A delivery rider is pinned under his own bike, screaming.',
  'A mother is shielding a baby with her own body, metres away.',
];
const TERRAIN: Record<string, [string, string]> = {
  subway: ['Drag it onto the live rail', 'It touches the third rail and the whole tunnel lights up blue.'],
  rooftop: ['Drive it toward the edge', 'It goes over the edge and hits a lower roof hard.'],
  river: ['Force it into the deep water', 'The current takes it and slams it into the bridge pier.'],
  beach: ['Use the surf against it', 'A wave knocks it flat, and you are on it before it rises.'],
  harbor: ['Drop a container on it', 'The crane chain snaps where you hit it, and two tonnes of steel come down.'],
  office: ['Bring the ceiling down', 'You kick out a support and the ceiling comes down on it.'],
  ruins: ['Bring the rubble down', 'You pull the last support and the ruin falls in on it.'],
  street_night: ['Hit it with the traffic', 'You lure it into the road just as a truck comes round the corner.'],
  street_rain: ['Use the flooded street', 'You knock a power line into the water. The puddle it stands in boils.'],
  shrine: ['Drive it through the torii', 'It hits the old gate and recoils, burning, as if the gate remembers something.'],
  snow: ['Start an avalanche', 'You shout, and the snow above you lets go.'],
  park: ['Use the trees', 'You drop a dead branch on it from above.'],
  hospital: ['Hit it with a defibrillator', 'You jam the paddles into it and fire. Every light on the ward flickers.'],
  apartment: ['Throw it down the stairwell', 'You catch it off balance and it goes down three flights, hard.'],
  bedroom: ['Smother it in the dark', 'You throw the duvet over it and bring a chair down, again and again.'],
  bar: ['Smash a bottle of spirits and light it', 'The bar goes up in blue fire, and so does it.'],
  alley: ['Drop the fire escape on it', 'You kick the rusted ladder loose and it comes down like a guillotine.'],
  school: ['Lure it into the gym and drop the hoop', 'The basketball frame comes down on it with a clang you feel in your teeth.'],
  bureau: ['Trigger the containment shutters', 'Steel shutters slam down and catch it halfway through.'],
  train: ['Throw it from the carriage', 'You get the door open at speed and it is gone, bouncing along the tracks.'],
  graveyard: ['Push over a gravestone', 'A heavy old stone comes down on it. Something under the ground seems to approve.'],
  festival: ['Throw the fireworks stall at it', 'Every rocket goes off at once, right in its face.'],
  ramen: ['Throw the boiling stockpot', 'Twenty litres of boiling broth hit it full in the face.'],
  convenience: ['Bring the shelves down', 'You tip a whole aisle onto it.'],
  cafe: ['Hit it with the espresso machine', 'You rip the boiling machine off the counter and swing.'],
  castle: ['Drop the gate on it', 'The old portcullis comes down like it has been waiting four hundred years.'],
  torii: ['Drive it through the red gates', 'It hits the gates and burns, as if they remember what they are for.'],
  tower: ['Cut the antenna cables', 'The cables whip loose and wrap around it, sparking.'],
  onsen: ['Open the boiling spring', 'You kick the valve and scalding water floods the floor.'],
  karaoke: ['Turn every speaker to full', 'The feedback is so loud it staggers.'],
  void: ['Find the edge of the dark', 'You shove it toward the place where the dark ends, and it screams.'],
  hell: ['There is nothing here to use but rage', 'You use it.'],
  burning: ['Push it into the fire', 'You shove it into the burning wreck and it screams.'],
};
const terrainOf = (lair: string): [string, string] => TERRAIN[lair] ?? ['Use whatever is around you', 'You grab the nearest heavy thing and swing it with everything you have.'];

// ------------------------------------------------------------------ state helpers

const key = (c: Ctx) => String(c.vars.devil);
const name = (c: Ctx) => t(key(c));
const Name = (c: Ctx) => cap(name(c));
const src = (c: Ctx): 'hunt' | 'ambush' => (c.vars.src === 'ambush' ? 'ambush' : 'hunt');
const lair = (c: Ctx) => DEVIL_STORIES[key(c)]?.lair ?? 'street_night';
const devil = (c: Ctx): Devil => devilFrom(key(c), num(c, 'fear') || 30);
const move = (c: Ctx): [MoveType, string] => {
  const m = String(c.vars.move ?? 'quick');
  if (m === 'signature') return ['signature', `unleashes ${kitOf(key(c))?.attack[0] ?? 'its full power'}`];
  const list = MOVES[bodyOf(key(c))];
  return list.find(([type]) => type === m) ?? list[0];
};
const baseDiff = (c: Ctx) => 18 + (num(c, 'fear') || 30) * 0.5 * enemyScale(c.s) - num(c, 'focus') * 6 - (c.s.devils[key(c)]?.known ? 8 : 0);

function bar(n: number, max: number): string {
  return '■'.repeat(Math.max(0, n)) + '□'.repeat(Math.max(0, max - n));
}

function pickMove(c: Ctx) {
  const sig = kitOf(key(c)) && c.rng.chance(0.22);
  const list = MOVES[bodyOf(key(c))];
  setVar(c, 'move', sig ? 'signature' : c.rng.pick(list)[0]);
  setVar(c, 'bys', src(c) === 'hunt' && num(c, 'round') >= 1 && !num(c, 'bysDone') && c.rng.chance(0.3) ? c.rng.int(0, BYSTANDERS.length - 1) + 1 : 0);
}

function art(c: Ctx, pose: Pose, fx: string[] = [], mood: 'angry' | 'scared' | 'smirk' | 'sad' = 'angry'): ArtSpec {
  return { bg: lair(c), devil: key(c), pose, fx, actors: [{ id: 'player', mood }] };
}

/** The devil's blow lands. Returns the damage dealt. */
function takeHit(c: Ctx, scale = 1): number {
  const [type] = move(c);
  const d = devil(c);
  const dmg = Math.max(2, Math.round(d.power * 0.2 * HIT[type] * damageTaken(c.s, src(c)) * scale * (0.75 + c.rng.next() * 0.5)));
  gain(c, { stats: { health: -dmg, sanity: -1 } });
  setVar(c, 'taken', num(c, 'taken') + dmg);
  return dmg;
}

/** After the player acts: check for the end, otherwise set up the next round. */
function nextRound(c: Ctx, text: string, fx: string[] = []): Outcome {
  const dhp = num(c, 'dhp');
  if (dhp <= 0) return finish(c, 'win', text);
  if (c.s.stats.health <= 0) return finish(c, 'dead', text);
  if (c.s.stats.health <= 12) return finish(c, 'loss', text);
  if (dhp === 1 && num(c, 'round') >= 2 && !num(c, 'noEscape') && c.rng.chance(0.18)) return finish(c, 'escaped', text);
  if (num(c, 'round') >= 9) return finish(c, 'escaped', `${text}\n\nThe fight has gone on too long. ${Name(c)} breaks away while you are both gasping.`);
  setVar(c, 'round', num(c, 'round') + 1);
  pickMove(c);
  return { text, art: art(c, 'hurt', fx), next: 'round' };
}

type End = 'win' | 'loss' | 'dead' | 'fled' | 'spared' | 'escaped';

function finish(c: Ctx, end: End, lead: string): Outcome {
  const st = DEVIL_STORIES[key(c)];
  const d = devil(c);
  setVar(c, 'end', end);
  let tail = '';
  let pose: Pose = 'idle';
  let title = '';
  switch (end) {
    case 'win':
      c.s = applyWin(c.s, d, c.rng, src(c), 0.3);
      tail = st?.win ?? `${Name(c)} falls and does not get up.`;
      pose = 'dead'; title = `${Name(c)} is dead`;
      break;
    case 'loss': {
      const r = applyLoss(c.s, d, c.rng, src(c), 3);
      c.s = r.state;
      if (r.lostPart) setVar(c, 'lost', r.lostPart);
      tail = `${st?.loss ?? `${Name(c)} leaves you broken.`}${r.lostPart ? `\n\nYou lose your ${t('partName.' + r.lostPart)}.` : ''}`;
      pose = 'attack'; title = `${Name(c)} wins`;
      break;
    }
    case 'dead':
      c.s = { ...c.s, flags: { ...c.s.flags, diedInCombat: true } };
      tail = st?.loss ?? 'It is the last thing you see.';
      pose = 'attack'; title = 'The last fight';
      break;
    case 'fled':
      tail = `You get away. Behind you, ${name(c)} does not follow, this time.`;
      title = 'You escape';
      break;
    case 'spared':
      tail = `You lower your weapon. ${Name(c)} stares at you, bleeding, not understanding. Then it drags itself away into the dark. Devils do not forget mercy. They do not always know what to do with it.`;
      pose = 'hurt'; title = 'Mercy';
      break;
    case 'escaped':
      c.s = setDevil(c.s, key(c), { status: 'free' });
      tail = `${Name(c)} tears itself free and flees, leaving a trail of black blood. It is badly hurt. It will remember you.`;
      pose = 'hurt'; title = `${Name(c)} escapes`;
      break;
  }
  c.s = spawnBattleStories(c.s, {
    devil: key(c), end, saved: num(c, 'saved'), taken: num(c, 'taken'), rounds: num(c, 'round') + 1,
    lost: c.vars.lost ? String(c.vars.lost) : undefined, tier: tierOf(key(c)),
  });
  const fx = end === 'win' ? ['slash', 'blood_heavy'] : end === 'loss' || end === 'dead' ? ['claws', 'blood_heavy', 'wound'] : ['blood'];
  return { title, text: `${lead}\n\n${tail}`, art: art(c, pose, fx, end === 'win' ? 'smirk' : end === 'spared' ? 'sad' : 'scared') };
}

// ------------------------------------------------------------------ options

function attackOption(kind: 'strike' | 'counter' | 'guard'): Option {
  const stat = kind === 'strike' ? 'strength' : kind === 'counter' ? 'smarts' : 'resolve';
  const diff = (c: Ctx) => baseDiff(c) + MOD[move(c)[0]][kind] + (kind === 'counter' ? 6 : 0);
  const label: Record<typeof kind, string> = { strike: 'Strike hard', counter: 'Read its move and counter', guard: 'Brace and hold your ground' };
  return {
    label: label[kind],
    hint: (c) => `${hintFor(stat, diff(c))(c)} · ${kind === 'strike' ? '1 hit' : kind === 'counter' ? '2 hits' : move(c)[0] === 'heavy' ? 'block + 1 hit' : 'block, then focus'}`,
    run: (c) => {
      const ok = check(c, stat, diff(c));
      const [type] = move(c);
      if (kind === 'strike') {
        if (ok) { setVar(c, 'dhp', num(c, 'dhp') - 1); setVar(c, 'focus', 0); return nextRound(c, `You hit it, hard. ${Name(c)} reels.`, ['slash', 'blood']); }
        const dmg = takeHit(c);
        return nextRound(c, `You swing, and ${name(c)} is not there. Its blow lands instead (-${dmg} health).`, ['claws', 'blood']);
      }
      if (kind === 'counter') {
        if (ok) { setVar(c, 'dhp', num(c, 'dhp') - 2); setVar(c, 'focus', 0); return nextRound(c, `You see it coming a heartbeat early, slip inside it, and drive your weapon home. A clean, terrible hit.`, ['slash', 'blood_heavy']); }
        const dmg = takeHit(c, 1.15);
        return nextRound(c, `You guess wrong. It was a feint, and it catches you wide open (-${dmg} health).`, ['claws', 'blood', 'wound']);
      }
      if (ok) {
        if (type === 'heavy' || type === 'signature') { setVar(c, 'dhp', num(c, 'dhp') - 1); return nextRound(c, `You take it on your guard, every bone shaking, and hit back while it is still recovering.`, ['sparks', 'slash']); }
        setVar(c, 'focus', Math.min(2, num(c, 'focus') + 1));
        return nextRound(c, 'You hold. Nothing gets through. You are learning how it moves.', ['sparks']);
      }
      const dmg = takeHit(c, 0.5);
      return nextRound(c, `Your guard holds, mostly (-${dmg} health).`, ['sparks', 'blood']);
    },
  };
}

const terrainOption: Option = {
  label: (c) => terrainOf(lair(c))[0],
  show: (c) => !num(c, 'terrain'),
  hint: (c) => {
    const stat = c.s.stats.smarts >= c.s.stats.strength ? 'smarts' : 'strength';
    return `${hintFor(stat, baseDiff(c) - 4 + MOD[move(c)[0]].terrain)(c)} · 2 hits · once`;
  },
  run: (c) => {
    setVar(c, 'terrain', 1);
    const stat = c.s.stats.smarts >= c.s.stats.strength ? 'smarts' : 'strength';
    if (check(c, stat, baseDiff(c) - 4 + MOD[move(c)[0]].terrain)) { setVar(c, 'dhp', num(c, 'dhp') - 2); return nextRound(c, terrainOf(lair(c))[1], ['sparks', 'blood_heavy']); }
    const dmg = takeHit(c);
    return nextRound(c, `It does not work. ${Name(c)} sees what you are trying and punishes you for it (-${dmg} health).`, ['claws', 'blood']);
  },
};

function contractOptions(): Option[] {
  return Object.keys(MARKS).map((k) => ({
    label: () => `${kitOf(k)?.attack[0] ?? MARKS[k].power[0]} (${t(k)})`,
    show: (c: Ctx) => c.s.contracts.some((x) => x.devilId === k) && !c.vars[`call:${k}`] && k !== key(c),
    hint: (c: Ctx) => `${hintFor('resolve', baseDiff(c) - 18)(c)} · ${Math.ceil(TIER_STRIKE[tierOf(k)] / 2)} hits · costs health and sanity · once`,
    run: (c: Ctx) => {
      setVar(c, `call:${k}`, 1);
      const tier = tierOf(k);
      gain(c, { stats: { sanity: -2 - tier, health: -1 - tier } });
      if (check(c, 'resolve', baseDiff(c) - 18)) {
        setVar(c, 'dhp', num(c, 'dhp') - Math.ceil(TIER_STRIKE[tier] / 2));
        return nextRound(c, `${kitOf(k)?.attack[1] ?? MARKS[k].power[1]}`, ['sparks', 'slash', 'blood_heavy']);
      }
      const dmg = takeHit(c, 0.8);
      return nextRound(c, `${cap(t(k))} answers too slowly. The price is paid anyway, and ${name(c)} hits you while you wait (-${dmg} health).`, ['claws', 'blood']);
    },
  }));
}

const shieldOption: Option = {
  label: 'Shield the bystander',
  show: (c) => num(c, 'bys') > 0,
  hint: (c) => `${hintFor('resolve', baseDiff(c))(c)} · saves a life · no attack`,
  run: (c) => {
    setVar(c, 'saved', num(c, 'saved') + 1);
    setVar(c, 'bysDone', 1);
    if (check(c, 'resolve', baseDiff(c))) { gain(c, { stats: { sanity: 3 }, notoriety: 1 }); return nextRound(c, 'You throw yourself between them and the devil and drag them clear. They run. They are alive.', ['sparks']); }
    const dmg = takeHit(c, 1.2);
    return nextRound(c, `You get them clear, and take the blow meant for them (-${dmg} health). They are alive. That is what matters.`, ['claws', 'blood_heavy']);
  },
};

const runOption: Option = {
  label: 'Break off and run',
  hint: (c) => `${hintFor('resolve', baseDiff(c) + (src(c) === 'hunt' ? 5 : -5))(c)} · ends the fight`,
  run: (c) => {
    if (check(c, 'resolve', baseDiff(c) + (src(c) === 'hunt' ? 5 : -5))) return finish(c, 'fled', 'You disengage and run, and keep running.');
    const dmg = takeHit(c);
    return nextRound(c, `You turn to run. It catches you from behind (-${dmg} health). You have to keep fighting.`, ['claws', 'blood']);
  },
};

const spareOption: Option = {
  label: 'Spare it',
  show: (c) => num(c, 'dhp') === 1,
  hint: () => 'Lets it live · it will remember',
  run: (c) => finish(c, 'spared', `${Name(c)} is down, one blow from death.`),
};

const dealOption: Option = {
  label: 'Offer it a deal: its life for a contract',
  show: (c) => c.s.age >= 16 && num(c, 'dhp') <= Math.floor(num(c, 'dmax') / 2) && !c.s.contracts.some((x) => x.devilId === key(c)),
  hint: () => 'It is beaten. It may listen.',
  run: (c) => {
    setVar(c, 'end', 'deal');
    c.s = spawnBattleStories(c.s, { devil: key(c), end: 'deal', saved: num(c, 'saved'), taken: num(c, 'taken'), rounds: num(c, 'round') + 1, tier: tierOf(key(c)) });
    return { title: 'A beaten devil', text: `${Name(c)} is broken and bleeding. You hold your weapon at its throat and name your terms. For the first time, it looks afraid of you.`, art: art(c, 'offer', ['blood']), chain: { scenario: 'contract', vars: { devil: key(c), ctx: 'ambush', discount: 1 } } };
  },
};

// ------------------------------------------------------------------ scenario

const battle: Scenario = {
  id: 'battle',
  start: 'open',
  stages: {
    open: {
      title: (c) => `Battle: ${Name(c)}`,
      text: (c) => {
        const adv = num(c, 'adv');
        const lead = src(c) === 'ambush' ? `${Name(c)} is on you before you can think.` : `It comes down to this: you and ${name(c)}, face to face.`;
        return `${lead}${adv > 0 ? ` Everything you did to get here pays off: it starts the fight already wounded.` : adv < 0 ? ' The hunt went badly. You are already hurt and it knows it.' : ''}\n\nIt can take ${num(c, 'dmax')} hits. ${src(c) === 'ambush' ? 'You did not choose this fight.' : 'You chose this fight.'} Choose how it goes.`;
      },
      art: (c) => art(c, 'attack', [], src(c) === 'ambush' ? 'scared' : 'angry'),
      options: [{ label: 'Fight', run: (c) => ({ text: `${Name(c)} ${move(c)[1]}.`, art: art(c, 'attack'), next: 'round' }) }],
    },
    round: {
      title: (c) => `Round ${num(c, 'round') + 1}: ${Name(c)}`,
      text: (c) => {
        const [type, desc] = move(c);
        const tip = { heavy: 'A heavy blow: guarding is your best chance.', quick: 'It is fast: read it and counter.', trick: 'It is trying to trick you: hold steady and wait.', swarm: 'It is everywhere at once: use your surroundings.', signature: 'Its signature attack. Brace yourself.' }[type];
        const bys = num(c, 'bys') ? `\n\n${BYSTANDERS[num(c, 'bys') - 1]}` : '';
        return `${Name(c)} ${desc}. ${tip}${bys}\n\n${Name(c)}: ${bar(Math.max(0, num(c, 'dhp')), num(c, 'dmax'))} (${Math.max(0, num(c, 'dhp'))}/${num(c, 'dmax')} hits left)\n\nYou: ${Math.round(c.s.stats.health)} health${num(c, 'focus') ? ` · focus +${num(c, 'focus')}` : ''}`;
      },
      art: (c) => art(c, move(c)[0] === 'trick' ? 'hidden' : 'attack', move(c)[0] === 'signature' ? ['sparks'] : []),
      options: [attackOption('strike'), attackOption('counter'), attackOption('guard'), terrainOption, shieldOption, ...contractOptions(), spareOption, dealOption, runOption],
    },
  },
};

register(battle);

/** Start vars for a battle against a devil (from a hunt or an ambush). */
export function battleVars(key: string, fear: number, src: 'hunt' | 'ambush', adv: number, seed: number) {
  const tier = tierOf(key);
  const dmax = 2 + tier + (fear >= 85 ? 1 : 0);
  const head = Math.max(0, Math.floor(adv / 2));
  const types = MOVES[bodyOf(key)];
  return { devil: key, fear, src, adv, dmax, dhp: Math.max(1, dmax - head), round: 0, move: types[seed % types.length][0], focus: 0, taken: 0, saved: 0 };
}
