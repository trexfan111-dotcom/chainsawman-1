/**
 * Devil scenarios: 'sighting', 'contract', 'hunt', 'ambush'. Each reads the devil's own
 * story (src/story/devils/*) from vars.devil, so every devil plays differently.
 */
import { BALANCE } from '../core/balance';
import { combatPower, fightDetailed } from '../core/combat';
import { enemyScale, passivePower } from '../core/bestiary';
import { battleVars } from './battle';
import { canSign, cheaper, contractPower, harsher, rollPayment, signOffer } from '../core/contracts';
import { devilFrom, isCanon, setDevil } from '../core/devils';
import { isEnemy } from '../core/people';
import { Rng } from '../core/rng';
import { check, gain, hintFor, num, odds, register, setVar, type Ctx, type Scenario } from '../core/story';
import type { ArtSpec, ContractOffer, Devil, Payment, Pose, StatKey } from '../core/types';
import { hashStr } from '../content/hash';
import { t } from '../content/strings';
import { CALAMITY_DEVILS } from './devils/calamity';
import { CITY_DEVILS } from './devils/city';
import { NIGHT_DEVILS } from './devils/night';
import { STREET_DEVILS } from './devils/street';
import { CANON_A } from './devils/canonA';
import { CANON_B } from './devils/canonB';
import { CANON_C } from './devils/canonC';
import { NEW_CANON } from './devils/canonAll';
import { canonStory } from './devils/canonSpec';
import { MINOR_STORIES } from './devils/minor';
import type { DevilStory, HuntOpt } from './devils/types';
import { MARKS } from './marks';
import { powerOptions } from './marksEngine';
import { moodFor, playerMental, resonance } from '../core/traits';

export const DEVIL_STORIES: Record<string, DevilStory> = Object.fromEntries(
  [...STREET_DEVILS, ...CITY_DEVILS, ...NIGHT_DEVILS, ...CALAMITY_DEVILS, ...CANON_A, ...CANON_B, ...CANON_C, ...NEW_CANON.map(canonStory), ...MINOR_STORIES].map((d) => [d.key, d]),
);

const story = (c: Ctx) => DEVIL_STORIES[String(c.vars.devil)];
const name = (c: Ctx) => t(String(c.vars.devil));
const Name = (c: Ctx) => cap(name(c));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function devilOf(c: Ctx): Devil {
  const key = String(c.vars.devil);
  const rec = c.s.devils[key];
  return devilFrom(key, rec?.fear ?? 30);
}
const fear = (c: Ctx) => devilOf(c).fear;

const art = (c: Ctx, pose: Pose, extra: Partial<ArtSpec> = {}): ArtSpec => ({
  bg: story(c)?.lair ?? 'street_night',
  devil: String(c.vars.devil),
  pose,
  actors: [{ id: 'player', mood: pose === 'dead' ? 'smirk' : pose === 'offer' ? moodFor(playerMental(c.s)) : 'scared' }],
  ...extra,
});

// ---------------------------------------------------------------- temperament

const temper = (c: Ctx) => MARKS[String(c.vars.devil)]?.temper;
const res = (c: Ctx) => resonance(c.s, temper(c));
/** Hint with resonance explained, e.g. "Resolve · 64% · your shy nature mirrors its own". */
const resHint = (stat: StatKey, diff: (c: Ctx) => number) => (c: Ctx) => {
  const r = res(c);
  return `${hintFor(stat, diff(c), r.bonus)(c)}${r.why ? ` · ${r.why} (${r.bonus > 0 ? '+' : ''}${r.bonus})` : ''}`;
};

// ---------------------------------------------------------------- prices

export function paymentPhrase(p: Payment): string {
  switch (p.kind) {
    case 'lifespan': return `${p.years} years of your life`;
    case 'bodyPart': return `your ${t('partName.' + p.part)}`;
    case 'memories': return `${p.amount} of your dearest memories`;
    case 'sanity': return `a ${p.amount > 15 ? 'large ' : ''}piece of your mind`;
    case 'bloodTithe': return `${p.perYear} pints of blood every year until you die`;
  }
}

/** The offer on the table: the one from the Devils tab, or a fresh one (pure, seeded). */
function currentOffer(c: Ctx): ContractOffer {
  const d = devilOf(c);
  if (c.vars.pay) return { devil: d, power: contractPower(d.fear, d.id), payment: JSON.parse(String(c.vars.pay)) as Payment };
  const listed = c.s.offers.find((o) => o.devil.id === d.id);
  let payment = listed?.payment ?? rollPayment(new Rng(hashStr(`${d.id}|${c.s.age}|${c.s.seed}`)), d.fear, c.s, c.s.devils[d.id]?.offended, d.id);
  if (c.vars.discount) payment = cheaper(payment);
  return { devil: d, power: contractPower(d.fear, d.id), payment };
}

const fill = (c: Ctx, s: string) => s.replace('{price}', paymentPhrase(currentOffer(c).payment)).replace('{you}', c.s.given);

// ---------------------------------------------------------------- sighting

const sighting: Scenario = {
  id: 'sighting',
  start: 'main',
  stages: {
    main: {
      title: (c) => `${Name(c)} sighted`,
      text: (c) => story(c).sighting.text,
      art: (c) => art(c, 'idle'),
      options: [
        {
          label: (c) => story(c).sighting.observe[0],
          hint: (c) => hintFor('smarts', 15 + fear(c) * 0.5)(c),
          run: (c) => {
            const [, ok, bad] = story(c).sighting.observe;
            if (check(c, 'smarts', 15 + fear(c) * 0.5)) {
              c.s = setDevil(c.s, String(c.vars.devil), { known: true });
              gain(c, { stats: { smarts: 1 } });
              return { text: `${ok}\n\nYou now know its weakness. Hunting ${name(c)} will be easier.`, art: art(c, 'hidden', { actors: [{ id: 'player', mood: 'neutral' }] }) };
            }
            gain(c, { stats: { sanity: -c.rng.int(3, 7) } });
            return { text: bad, art: art(c, 'attack') };
          },
        },
        {
          label: (c) => story(c).sighting.flee[0],
          hint: hintFor('resolve', 20),
          run: (c) => {
            const [, ok, bad] = story(c).sighting.flee;
            if (check(c, 'resolve', 20)) return { text: ok, art: { bg: 'street_night', actors: [{ id: 'player', mood: 'neutral' }] } };
            gain(c, { stats: { health: -c.rng.int(3, 8), sanity: -2 } });
            return { text: bad, art: art(c, 'attack') };
          },
        },
        {
          label: (c) => story(c).sighting.approach[0],
          hint: resHint('resolve', (c) => 25 + fear(c) * 0.5),
          show: (c) => c.s.age >= BALANCE.contracts.minAge,
          run: (c) => {
            const [, ok, bad] = story(c).sighting.approach;
            if (check(c, 'resolve', 25 + fear(c) * 0.5, res(c).bonus)) {
              return { text: `${ok}\n\nBecause you came to it, the devil offers you a better deal.`, art: art(c, 'offer'), chain: { scenario: 'contract', vars: { devil: c.vars.devil, discount: 1, ctx: 'sighting' } } };
            }
            gain(c, { stats: { health: -Math.round(3 + fear(c) * 0.15), sanity: -4 } });
            return { text: bad, art: art(c, 'attack', { fx: ['claws', 'blood'] }) };
          },
        },
      ],
    },
  },
};

// ---------------------------------------------------------------- contract

const contract: Scenario = {
  id: 'contract',
  start: 'offer',
  stages: {
    offer: {
      title: (c) => `A contract with ${name(c)}`,
      text: (c) => {
        const st = story(c);
        const o = currentOffer(c);
        const mk = MARKS[String(c.vars.devil)];
        const intro = CONTEXT[String(c.vars.ctx ?? (c.vars.unprompted ? 'whisper' : ''))]?.(c) ?? '';
        const r = res(c);
        const temperLine = mk ? `\n\nIt seems ${mk.temper}.${r.why ? ` You sense ${r.why}.` : ''}` : '';
        const sev = o.devil.fear >= 75 || isCanonKey(o.devil.id);
        const burden = mk ? `\n\nIf you accept, ${mk.name.toLowerCase()} will follow you for as long as the contract lasts: ${mk.burden}${isCanonKey(o.devil.id) ? ' A canon devil\'s contract never ends, not even with your death.' : ''}` : '';
        const heavy = sev ? '\n\nThis is a devil of terrible power. It will come back, again and again, to collect more than the price.' : '';
        return `${intro}${fill(c, st.voice.greet)}${temperLine}\n\nIt offers its power. The price is ${paymentPhrase(o.payment)}.${burden}${heavy}`;
      },
      art: (c) => art(c, 'offer'),
      options: [
        {
          label: 'Accept the contract',
          show: (c) => canSign({ ...c.s, energy: 1 }, currentOffer(c)).ok,
          run: (c) => {
            const o = currentOffer(c);
            c.s = signOffer(c.s, o);
            if (c.vars.deathbed) gain(c, { stats: { health: 60 } });
            const forgot = o.payment.kind === 'memories' ? c.s.relationships.find((r) => r.id === c.s.marks.find((m) => m.devil === o.devil.id)?.forgot) : undefined;
            const forgotLine = forgot ? `\n\nAfterwards, you try to remember who you loved most in the world. There is a hole where a person used to be. Their name was ${forgot.family} ${forgot.given}, apparently. You do not know them now.` : '';
            const lifeLine = o.payment.kind === 'lifespan' ? `\n\nYou feel the years go. From now on you will always know the age at which you die: ${c.s.lifespan}.` : '';
            const partLine = o.payment.kind === 'bodyPart' ? `\n\nWhen it is over, your ${t('partName.' + o.payment.part)} is simply gone. The world will remind you every day.` : '';
            return { text: `${fill(c, story(c).voice.accept)}\n\nYou paid ${paymentPhrase(o.payment)}.${forgotLine}${lifeLine}${partLine}${c.vars.deathbed ? '\n\nYour wounds close. You were dying. Now you are not.' : ''}`, art: art(c, 'offer', { fx: ['sparks'] }) };
          },
        },
        {
          label: 'Haggle over the price',
          hint: resHint('smarts', (c) => 15 + fear(c) * 0.6),
          show: (c) => !c.vars.haggled,
          run: (c) => {
            setVar(c, 'haggled', 1);
            const o = currentOffer(c);
            if (check(c, 'smarts', 15 + fear(c) * 0.6, res(c).bonus)) {
              setVar(c, 'pay', JSON.stringify(cheaper(o.payment)));
              return { text: `${story(c).voice.haggleOk}\n\nNew price: ${paymentPhrase(cheaper(o.payment))}.`, next: 'offer' };
            }
            setVar(c, 'pay', JSON.stringify(harsher(o.payment)));
            gain(c, { stats: { sanity: -3 } });
            return { text: `${story(c).voice.haggleBad}\n\nNew price: ${paymentPhrase(harsher(o.payment))}.`, next: 'offer', art: art(c, 'attack') };
          },
        },
        {
          label: (c) => {
            const e = sacrificeTarget(c);
            return e ? `Offer ${e.family} ${e.given}'s life instead` : 'Offer someone else';
          },
          hint: () => 'Murder · no price for you',
          show: (c) => !!sacrificeTarget(c) && canSign({ ...c.s, energy: 1 }, currentOffer(c)).ok,
          run: (c) => {
            const e = sacrificeTarget(c)!;
            c.s = { ...c.s, relationships: c.s.relationships.map((r) => (r.id === e.id ? { ...r, alive: false } : r)), counters: { ...c.s.counters, murders: (c.s.counters.murders ?? 0) + 1 } };
            const o: ContractOffer = { ...currentOffer(c), payment: { kind: 'sanity', amount: 6 } };
            c.s = signOffer(c.s, o);
            gain(c, { stats: { sanity: -14, resolve: 3 } });
            return { text: `${story(c).voice.sacrifice}\n\n${e.family} ${e.given} is dead. You will never be connected to it, but you will know.`, art: art(c, 'offer', { fx: ['blood'] }) };
          },
        },
        {
          label: (c) => (c.vars.forced ? 'Refuse the order' : 'Refuse'),
          run: (c) => {
            if (c.vars.forced) {
              c.s = setDevil(c.s, String(c.vars.devil), { offended: true });
              c.s = { ...c.s, career: { ...c.s.career, performance: Math.max(0, c.s.career.performance - 45) } };
              gain(c, { stats: { resolve: 3 }, notoriety: -3 });
              return { title: 'Insubordination', text: 'You refuse. The officers exchange a look. Nobody says anything, but your name goes into a file, and the next promotion list does not include it.', art: { bg: 'bureau', actors: [{ id: 'player', mood: 'angry' }] } };
            }
            c.s = setDevil(c.s, String(c.vars.devil), { offended: true });
            c.s = { ...c.s, offers: c.s.offers.filter((o) => o.devil.id !== c.vars.devil) };
            return { text: story(c).voice.refuse, art: art(c, 'hidden') };
          },
        },
      ],
    },
  },
};

/** The person you hate most is the one you would offer up. */
function sacrificeTarget(c: Ctx) {
  return c.s.relationships.filter((r) => isEnemy(r) && r.role !== 'devil_companion').sort((a, b) => a.bond - b.bond)[0];
}

// ---------------------------------------------------------------- hunt

/** Round-by-round battles (tests and bots can switch to one-roll fights). */
export const BATTLES = { on: true };

const STAGE_TITLES = ['Tracking', 'Confrontation', 'The killing blow'];

/** How you came to be face to face with this devil, written into the contract scene. */
const CONTEXT: Record<string, (c: Ctx) => string> = {
  storyline: (c) => `You came looking for ${name(c)}, after everything. Now it is in front of you, and it is willing to talk.\n\n`,
  whisper: (c) => `${Name(c)} finds you when you are alone. It has been watching you for a long time.\n\n`,
  sighting: () => 'You walked up to it on your own, and it noticed.\n\n',
  ambush: () => 'It has you pinned. You begged, and it stopped to listen.\n\n',
  massacre: (c) => `The bodies are still warm. ${Name(c)} stands among them, dripping, and you are the only one left standing. It looks at you as if you have just become interesting.\n\n`,
  feeding: (c) => `You waited until ${name(c)} was sated. Now it is calm, almost sleepy, and willing to talk.\n\n`,
  cornered: (c) => `You cut the chains the hunters bound it with. ${Name(c)} is grateful, in the way devils are.\n\n`,
  ritual: () => 'The cultists are dead or fled. The summoning circle is still glowing, and what it called up is looking at you.\n\n',
  captive: (c) => `The interrogation room smells of blood and disinfectant. ${Name(c)} hangs in chains, beaten and hungry. Behind you, two senior hunters wait with their arms folded. This is not a request.\n\n`,
  deathbed: (c) => `You are dying. You can feel it. Through the haze, ${name(c)} sits on the edge of the hospital bed, patient as a nurse.\n\n`,
};
const isCanonKey = (k: string) => isCanon(k);
const advOf = (c: Ctx) => num(c, 'adv') + (c.s.devils[String(c.vars.devil)]?.known ? 1 : 0);
const diffOf = (c: Ctx, mod: number) => 18 + fear(c) * 0.55 + mod;
const bonusOf = (c: Ctx, stat: StatKey) => (stat === 'smarts' && c.s.devils[String(c.vars.devil)]?.known ? 15 : 0);

function huntOption(i: number, j: number) {
  const opt = (c: Ctx): HuntOpt => story(c).hunt[i].opts[j];
  return {
    label: (c: Ctx) => opt(c)[0],
    hint: (c: Ctx) => {
      const [, stat, mod] = opt(c);
      if (stat === 'flee') return 'Ends the hunt';
      const base = `${hintFor(stat, diffOf(c, mod), bonusOf(c, stat))(c)}`;
      return i === 2 ? `${base} · then fight (${Math.round(winPreview(c, stat, mod) * 100)}% win)` : base;
    },
    run: (c: Ctx) => {
      const [, stat, mod, okText, badText] = opt(c);
      const d = devilOf(c);
      if (stat === 'flee') {
        if (c.rng.chance(0.7)) return { text: okText, title: 'You pull back', art: { bg: story(c).lair, actors: [{ id: 'player', mood: 'neutral' }] } as ArtSpec };
        gain(c, { stats: { health: -Math.round(4 + d.fear * 0.08) } });
        return { text: badText, title: 'You pull back, hurt', art: art(c, 'attack', { fx: ['claws', 'blood'] }) };
      }
      const ok = check(c, stat, diffOf(c, mod), bonusOf(c, stat));
      if (ok) {
        setVar(c, 'adv', num(c, 'adv') + (mod >= 5 ? 2 : 1));
        gain(c, { stats: { sanity: -1, [stat]: 0.5 } });
      } else {
        setVar(c, 'adv', num(c, 'adv') - 1);
        gain(c, { stats: { health: -Math.round((3 + d.fear * 0.1) * (0.7 + c.rng.next() * 0.6)), sanity: -2 } });
      }
      const text = ok ? okText : badText;
      if (i < 2) return { text, art: art(c, ok ? 'hurt' : 'attack', ok ? { fx: ['slash', 'blood'] } : { fx: ['claws', 'blood', 'wound'] }), next: `s${i + 2}` };
      return finishHunt(c, text);
    },
  };
}

/** The final fight, boosted by everything earned in the scene. */
function finishHunt(c: Ctx, text: string) {
  const d = devilOf(c);
  if (BATTLES.on) {
    return { title: 'Face to face', text: `${text}\n\nThere is nowhere left for either of you to go.`, art: art(c, 'attack', { fx: ['sparks'] }), chain: { scenario: 'battle', vars: battleVars(d.id, d.fear, 'hunt', advOf(c), c.s.age + d.fear) } };
  }
  const r = fightDetailed(c.s, d, c.rng, 'hunt', advOf(c) * BALANCE.combat.sceneAdvantage, false);
  c.s = r.state;
  const st = story(c);
  const outcome = r.won ? st.win : st.loss;
  const lost = r.lostPart ? `\n\nYou lose your ${t('partName.' + r.lostPart)}.` : '';
  return {
    title: r.won ? `${Name(c)} is dead` : `${Name(c)} wins`,
    text: `${text}\n\n${outcome}${lost}`,
    art: art(c, r.won ? 'dead' : 'attack', { fx: r.won ? ['slash', 'blood_heavy'] : ['claws', 'blood_heavy', 'wound'], actors: [{ id: 'player', mood: r.won ? 'smirk' : 'scared' }] }),
  };
}

/** Calling on a contracted devil during a hunt. */
const huntPowers = (i: number) =>
  powerOptions(
    (c, adv, text) => {
      setVar(c, 'adv', num(c, 'adv') + adv);
      if (i < 2) return { text, title: 'You call on your devil', art: art(c, 'hurt', { fx: ['sparks', 'blood'] }), next: `s${i + 2}` };
      return finishHunt(c, text);
    },
    (c) => String(c.vars.devil),
  );

/** Rough win chance for the final stage if this option succeeds. */
function winPreview(c: Ctx, stat: StatKey, mod: number): number {
  const p = odds(c, stat, diffOf(c, mod), bonusOf(c, stat));
  const advIfOk = advOf(c) + (mod >= 5 ? 2 : 1);
  const advIfBad = advOf(c) - 1;
  const d = devilOf(c);
  const w = (adv: number) => {
    const diff = combatPowerSafe(c) + passivePower(c.s, 'hunt') + adv * BALANCE.combat.sceneAdvantage - d.power * enemyScale(c.s);
    return 1 / (1 + Math.exp(-diff / BALANCE.combat.logisticScale));
  };
  return p * w(advIfOk) + (1 - p) * w(advIfBad);
}

const combatPowerSafe = (c: Ctx) => combatPower(c.s);

const huntStage = (i: number) => ({
  title: (c: Ctx) => `Hunting ${name(c)}: ${STAGE_TITLES[i]}`,
  text: (c: Ctx) => {
    const adv = advOf(c);
    const edge = i === 0 ? '' : adv > 0 ? `\n\nYou have the upper hand (+${adv}).` : adv < 0 ? `\n\nYou are on the back foot (${adv}).` : '';
    return story(c).hunt[i].text + edge;
  },
  art: (c: Ctx) => ({ bg: story(c).hunt[i].bg, devil: String(c.vars.devil), pose: story(c).hunt[i].pose, actors: [{ id: 'player', mood: i === 0 ? 'neutral' : 'angry' }] }) as ArtSpec,
  options: [...[0, 1, 2].map((j) => huntOption(i, j)), ...huntPowers(i)],
});

const hunt: Scenario = { id: 'hunt', start: 's1', stages: { s1: huntStage(0), s2: huntStage(1), s3: huntStage(2) } };

// ---------------------------------------------------------------- ambush

function ambushDevil(c: Ctx): Devil {
  const d = devilOf(c);
  const f = Math.max(1, Math.round(d.fear * BALANCE.combat.ambushFearScale));
  return devilFrom(d.id, f);
}

function ambushFight(c: Ctx, lead: string, bonus = 0) {
  const d = ambushDevil(c);
  const r = fightDetailed(c.s, { ...d }, c.rng, 'ambush', bonus, false);
  c.s = r.state;
  if (r.won) {
    // an ambush kill still kills the real devil
    c.s = setDevil(c.s, d.id, { status: 'slain' });
  }
  const lost = r.lostPart ? ` You lose your ${t('partName.' + r.lostPart)}.` : '';
  return {
    title: r.won ? `You killed ${name(c)}` : `${Name(c)} tears into you`,
    text: r.won
      ? `${lead} Somehow, impossibly, you win. ${Name(c)} comes apart in front of you, and you stand there shaking.`
      : `${lead} You are not strong enough. ${Name(c)} leaves you broken on the ground and vanishes.${lost}`,
    art: art(c, r.won ? 'dead' : 'attack', { fx: r.won ? ['slash', 'blood'] : ['claws', 'blood_heavy'] }),
  };
}

const ambush: Scenario = {
  id: 'ambush',
  start: 'main',
  stages: {
    main: {
      title: (c) => `Ambushed by ${name(c)}`,
      text: (c) => story(c).ambush,
      art: (c) => art(c, 'attack'),
      options: [
        {
          label: 'Fight back',
          hint: (c) => {
            const d = ambushDevil(c);
            const p = 1 / (1 + Math.exp(-(combatPower(c.s) - d.power) / BALANCE.combat.logisticScale));
            return `Fight · ${Math.round(p * 100)}% win`;
          },
          run: (c) => {
            if (!BATTLES.on) return ambushFight(c, 'You throw yourself at it with everything you have.');
            const d = ambushDevil(c);
            return { title: 'Fight back', text: 'You throw yourself at it with everything you have.', art: art(c, 'attack'), chain: { scenario: 'battle', vars: battleVars(d.id, d.fear, 'ambush', 0, c.s.age + d.fear) } };
          },
        },
        {
          label: 'Run',
          hint: (c) => hintFor('resolve', 15 + fear(c) * 0.4)(c),
          run: (c) => {
            if (check(c, 'resolve', 15 + fear(c) * 0.4)) {
              gain(c, { stats: { sanity: -2 } });
              return { title: 'You escaped', text: `You run, and you do not stop until your lungs give out. ${Name(c)} does not follow.`, art: { bg: 'street_night', actors: [{ id: 'player', mood: 'scared' }] } };
            }
            return ambushFight(c, 'You run, but it is faster. It catches you and you have to fight.');
          },
        },
        {
          label: 'Beg it for a deal',
          hint: resHint('resolve', (c) => 30 + fear(c) * 0.4),
          show: (c) => c.s.age >= BALANCE.contracts.minAge,
          run: (c) => {
            if (check(c, 'resolve', 30 + fear(c) * 0.4, res(c).bonus)) {
              return { title: 'It hesitates', text: `"Wait!" you shout. "I can give you something!" ${Name(c)} stops, curious. It wants to hear your offer.`, art: art(c, 'offer'), chain: { scenario: 'contract', vars: { devil: c.vars.devil, ctx: 'ambush' } } };
            }
            return ambushFight(c, 'It does not care what you have to offer.');
          },
        },
        ...powerOptions((c, adv, text) => ambushFight(c, text, adv * BALANCE.combat.sceneAdvantage), (c) => String(c.vars.devil)),
      ],
    },
  },
};

register(sighting, contract, hunt, ambush);
