/**
 * How contract marks shape the rest of a life:
 *  - echo lines woven into other scenes
 *  - foresight for the Future Devil's host
 *  - powers you can call on in fights (once per fight, at a price)
 *  - demand scenes when the devil comes back to collect
 */
import { kitOf, TIER_NAME, TIER_STRIKE } from '../core/bestiary';
import { fightDetailed } from '../core/combat';
import { devilFrom, isCanon } from '../core/devils';
import { murder, patchRel } from '../core/people';
import { check, gain, hintFor, hooks, num, register, setVar, type Ctx, type Option, type Scenario } from '../core/story';
import { resonance } from '../core/traits';
import type { ArtSpec, Mark } from '../core/types';
import { hashStr } from '../content/hash';
import { t } from '../content/strings';
import { MARKS } from './marks';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const hasMark = (c: Ctx, key: string) => c.s.marks.some((m) => m.devil === key);
export const markOf = (c: Ctx, key: string) => c.s.marks.find((m) => m.devil === key);
const nameOf = (r: { family: string; given: string }) => (r.family ? `${r.family} ${r.given}` : r.given);

// ---------------------------------------------------------------- echoes & foresight

hooks.foresee = (c) => hasMark(c, 'fear.future');

hooks.echo = (c) => {
  if (!c.s.marks.length || c.s.scene?.scenario === 'demand') return undefined;
  const h = hashStr(`${c.s.scene?.scenario}|${c.s.scene?.stage}|${c.s.age}|${c.s.seed}`);
  if (h % 100 > 55) return undefined; // not every scene, or it becomes noise
  const m = c.s.marks[h % c.s.marks.length];
  if (m.deathAge !== undefined && h % 3 === 0) {
    const left = m.deathAge - c.s.age;
    return `⟡ You know exactly how long you have: ${left} year${left === 1 ? '' : 's'}. You count them without meaning to.`;
  }
  if (m.forgot && h % 3 === 1) {
    const r = c.s.relationships.find((x) => x.id === m.forgot);
    if (r?.alive) return `⟡ Someone named ${nameOf(r)} keeps calling you. You have no idea who they are, but every time, something in your chest aches.`;
  }
  const story = MARKS[m.devil];
  return story ? `⟡ ${story.echoes[(h >>> 3) % 2]}` : undefined;
};

// ---------------------------------------------------------------- powers

/** "Call on" options for a fight. Each contracted devil can help once per fight. */
export function powerOptions(onUse: (c: Ctx, adv: number, text: string) => ReturnType<Option['run']>, exclude?: (c: Ctx) => string): Option[] {
  return Object.keys(MARKS).map((key) => ({
    label: () => {
      const k = kitOf(key);
      return k ? `${k.attack[0]} (${t(key)})` : `${MARKS[key].power[0]} (contract power)`;
    },
    hint: (c: Ctx) => {
      const m = markOf(c, key)!;
      const k = kitOf(key);
      const edge = k ? `${TIER_NAME[k.tier]} attack, +${TIER_STRIKE[k.tier]} edge` : 'Big edge';
      return `${edge} · costs ${['', 'a little', 'dearly', 'terribly'][m.severity]}`;
    },
    show: (c: Ctx) => hasMark(c, key) && !c.vars[`used:${key}`] && exclude?.(c) !== key,
    run: (c: Ctx) => {
      const m = markOf(c, key)!;
      setVar(c, `used:${key}`, 1);
      const extra = payForPower(c, m);
      const k = kitOf(key);
      return onUse(c, k ? TIER_STRIKE[k.tier] : m.severity + 1, `${k ? k.attack[1] : MARKS[key].power[1]}${extra}`);
    },
  }));
}

/** The price of borrowing a devil's power mid-fight, told as story. */
function payForPower(c: Ctx, m: Mark): string {
  gain(c, { stats: { sanity: -3 * m.severity, health: -2 * m.severity } });
  switch (m.devil) {
    case 'fear.fox': {
      gain(c, { stats: { looks: -3 } });
      return '\n\nThe Fox takes its fee: a mouthful of you. Your face will never be quite the same.';
    }
    case 'fear.war': {
      const loved = [...c.s.relationships].filter((r) => r.alive && r.bond > 20 && r.role !== 'devil_companion').sort((a, b) => b.bond - a.bond)[0];
      if (loved) {
        c.s = patchRel(c.s, loved.id, { bond: Math.max(-100, loved.bond - 20) });
        return `\n\nThe weapon War made was ${nameOf(loved)}\'s gift to you. It is gone now, and when you see ${loved.given} again, you cannot meet their eyes.`;
      }
      return '\n\nWar took the last thing you owned that you loved.';
    }
    case 'fear.angel':
      gain(c, { lifespan: -1 });
      return '\n\nThe blade is made of years. One of them was yours.';
    case 'fear.curse':
      gain(c, { lifespan: -1 });
      return '\n\nThe nails always take something from the hand that drives them.';
    case 'fear.darkness':
      gain(c, { stats: { sanity: -4 } });
      return '\n\nWhen the light comes back, you cannot remember your childhood bedroom.';
    case 'fear.famine':
      gain(c, { stats: { health: -4 } });
      return '\n\nYou are hollow for days afterwards.';
    case 'fear.control':
      return '\n\nIt worked because she let it. You feel her pleased, somewhere, and you know she will want something in return.';
    default:
      return m.severity >= 2 ? `\n\n${cap(t(m.devil))} will remember you owe it.` : '';
  }
}

// ---------------------------------------------------------------- demands

const demandArt = (c: Ctx, mood: 'scared' | 'angry' | 'sad' | 'neutral' = 'scared', fx?: string[]): ArtSpec => ({
  bg: 'apartment',
  devil: String(c.vars.devil),
  pose: 'offer',
  actors: [{ id: 'player', mood }],
  fx,
});

function angerUp(c: Ctx, by = 1) {
  c.s = { ...c.s, marks: c.s.marks.map((m) => (m.devil === c.vars.devil ? { ...m, anger: m.anger + by } : m)) };
}

const genericDemand: Option[] = [
  {
    label: (c) => MARKS[String(c.vars.devil)].demand.comply[0],
    run: (c) => {
      const m = markOf(c, String(c.vars.devil))!;
      const d = MARKS[m.devil].demand;
      gain(c, { stats: { sanity: -4 * m.severity, health: -2 * m.severity } });
      // obedience costs the people around you too
      const loved = c.s.relationships.find((r) => r.alive && r.bond > 30 && r.role !== 'devil_companion');
      let tail = '';
      if (loved && m.severity >= 2) {
        c.s = patchRel(c.s, loved.id, { bond: loved.bond - 8 * m.severity });
        tail = `\n\n${loved.given} notices you are not the same afterwards, and keeps a little more distance.`;
      }
      c.s = { ...c.s, marks: c.s.marks.map((x) => (x.devil === m.devil ? { ...x, anger: Math.max(0, x.anger - 1) } : x)) };
      return { text: `${d.comply[1]}${tail}`, art: demandArt(c, 'sad') };
    },
  },
  {
    label: (c) => MARKS[String(c.vars.devil)].demand.refuse[0],
    hint: (c) => {
      const m = markOf(c, String(c.vars.devil))!;
      const r = resonance(c.s, MARKS[m.devil].temper);
      return hintFor('resolve', 30 + 15 * m.severity + 8 * m.anger, r.bonus)(c);
    },
    run: (c) => {
      const m = markOf(c, String(c.vars.devil))!;
      const d = MARKS[m.devil].demand;
      const r = resonance(c.s, MARKS[m.devil].temper);
      if (check(c, 'resolve', 30 + 15 * m.severity + 8 * m.anger, r.bonus)) {
        angerUp(c);
        gain(c, { stats: { resolve: 2 } });
        return { title: 'You defy it', text: `${d.refuse[1]}\n\nIt will remember this.`, art: demandArt(c, 'angry') };
      }
      angerUp(c);
      gain(c, { stats: { health: -8 * m.severity, sanity: -5 * m.severity } });
      return { title: 'It punishes you', text: d.refuse[2], art: demandArt(c, 'scared', ['claws', 'blood']) };
    },
  },
];

/** Canon devils with their own demands. */
const CUSTOM: Record<string, Option[]> = {
  'fear.control': [
    {
      label: (c) => {
        const v = victim(c);
        return v ? `Do what she asks: hurt ${nameOf(v)}` : 'Do what she asks';
      },
      run: (c) => {
        const v = victim(c);
        gain(c, { stats: { sanity: -10 } });
        if (!v) return { text: 'She asks you to stand in the rain for an hour without moving. You do. You cannot stop yourself.', art: demandArt(c, 'sad', ['rain']) };
        const res = murder(c.s, c.rng, v.id, true);
        c.s = { ...res.state, prisonUntil: c.s.prisonUntil }; // she makes sure nobody looks into it
        return { title: 'Obedience', text: `She wants ${nameOf(v)} gone. You find ${v.given} at home. You are very calm. Afterwards, she pats your head.\n\nNo one ever investigates. She saw to that.`, art: { bg: 'apartment', devil: 'fear.control', pose: 'offer', actors: [{ id: 'player', mood: 'neutral' }, { id: v.id, mood: 'dead' }], fx: ['blood_heavy'] } };
      },
    },
    {
      label: 'Fight the leash',
      hint: (c) => hintFor('resolve', 75 + 8 * (markOf(c, 'fear.control')?.anger ?? 0), resonance(c.s, 'cold').bonus)(c),
      run: (c) => {
        if (check(c, 'resolve', 75 + 8 * (markOf(c, 'fear.control')?.anger ?? 0), resonance(c.s, 'cold').bonus)) {
          angerUp(c);
          return { title: 'For one moment, free', text: 'You say no. The word costs you a nosebleed and a week of sleep. She looks at you with real interest for the first time. "Good dog," she says. "Not yet, then."', art: demandArt(c, 'angry', ['blood']) };
        }
        angerUp(c, 2);
        gain(c, { stats: { sanity: -15, health: -10 } });
        return { title: 'The leash holds', text: 'You open your mouth to refuse. You hear yourself say "Of course." You spend the night doing things you will not let yourself remember.', art: demandArt(c, 'sad', ['blood']) };
      },
    },
  ],
  'fear.future': [
    {
      label: 'Listen to how you die',
      run: (c) => {
        const ways = ['in a hospital bed, holding a stranger\'s hand', 'on a rooftop, in the rain, laughing', 'alone, in a quiet room, without pain', 'in a fight you could have walked away from', 'surrounded by people who love you, too early'];
        const how = ways[hashStr(`${c.s.seed}|future`) % ways.length];
        gain(c, { stats: { sanity: -6, resolve: 4 } });
        return { title: 'A prophecy', text: `It sings it to you, cheerfully, in perfect detail: you will die ${how}. It will not tell you when.\n\nKnowing changes you. You stop wasting time.`, art: demandArt(c, 'sad') };
      },
    },
    {
      label: 'Try to change the future',
      hint: hintFor('smarts', 70),
      run: (c) => {
        if (check(c, 'smarts', 70)) {
          gain(c, { lifespan: 3 });
          return { title: 'A different future', text: 'You do something so unexpected it stops singing mid-note. "Oh," it says. "That changes things." Your future just got a little longer.', art: demandArt(c, 'neutral') };
        }
        gain(c, { lifespan: -3, stats: { sanity: -4 } });
        return { title: 'Fate holds', text: '"No, no, no," it giggles. "That was always going to happen." Your future just got shorter.', art: demandArt(c, 'scared') };
      },
    },
  ],
  'fear.death': [
    {
      label: (c) => {
        const v = victim(c, true);
        return v ? `Sit with ${nameOf(v)} at the end` : 'Sit with a stranger at the end';
      },
      run: (c) => {
        const v = victim(c, true);
        gain(c, { stats: { sanity: -8, resolve: 3 } });
        if (v) c.s = patchRel(c.s, v.id, { alive: false });
        return { title: 'Collection', text: v ? `${nameOf(v)} dies peacefully, holding your hand. Death thanks you. You hate that it helps.` : 'You hold a stranger\'s hand in a hospice while she takes them. It is gentle. You will never forget it.', art: { bg: 'hospital', devil: 'fear.death', pose: 'offer', actors: [{ id: 'player', mood: 'sad' }, ...(v ? [{ id: v.id, mood: 'dead' as const }] : [])] } };
      },
    },
    genericDemand[1],
  ],
  'fear.war': [
    {
      label: 'Report to the front',
      run: (c) => {
        const d = devilFrom('fear.air_raid', 60);
        const r = fightDetailed(c.s, d, c.rng, 'ambush', 10, false);
        c.s = r.state;
        gain(c, { stats: { sanity: -8 } });
        return { title: 'Conscripted', text: r.won ? 'You fight in a battle no newspaper will ever report. Your side wins. Nobody tells you what the war was about.' : 'You fight in a battle no newspaper will ever report. You come home wounded, carrying someone else\'s dog tags.', art: { bg: 'ruins', devil: 'fear.war', pose: 'attack', actors: [{ id: 'player', mood: 'angry' }], fx: ['blood', 'fire'] } };
      },
    },
    genericDemand[1],
  ],
};

function victim(c: Ctx, loved = false) {
  const alive = c.s.relationships.filter((r) => r.alive && r.role !== 'devil_companion' && r.role !== 'parent');
  const sorted = loved ? alive.sort((a, b) => b.bond - a.bond) : alive.sort((a, b) => a.bond - b.bond);
  return sorted[0];
}

const demand: Scenario = {
  id: 'demand',
  start: 'main',
  stages: {
    main: {
      title: (c) => `${cap(t(String(c.vars.devil)))} comes to collect`,
      text: (c) => {
        const m = markOf(c, String(c.vars.devil));
        const story = MARKS[String(c.vars.devil)];
        if (!m || !story) return 'Something you owe has come due.';
        const anger = m.anger >= 2 ? `\n\nIt is angry. You have defied it ${m.anger} times.` : '';
        return `${story.demand.text}\n\n${story.name}: ${story.burden}${anger}`;
      },
      art: (c) => demandArt(c),
      options: [
        {
          label: 'Let it go',
          show: (c: Ctx) => !markOf(c, String(c.vars.devil)),
          run: () => ({ title: 'It fades', text: 'The presence fades before it can speak. Whatever you owed it, you no longer do.' }),
        },
        ...[0, 1].map((i) => ({
        show: (c: Ctx) => !!markOf(c, String(c.vars.devil)),
        label: (c: Ctx) => {
          const opts = CUSTOM[String(c.vars.devil)] ?? genericDemand;
          const o = opts[i];
          return typeof o.label === 'function' ? o.label(c) : o.label;
        },
        hint: (c: Ctx) => (CUSTOM[String(c.vars.devil)] ?? genericDemand)[i].hint?.(c) ?? '',
        run: (c: Ctx) => (CUSTOM[String(c.vars.devil)] ?? genericDemand)[i].run(c),
      }))],
    },
  },
};

register(demand);

export { isCanon, num };
