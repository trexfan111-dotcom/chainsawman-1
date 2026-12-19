/**
 * World scenarios: how contracts actually happen (pursuit, captives, deathbeds), rogue
 * devil hunters, Bureau divisions and missions, and life experiences.
 */
import { BALANCE } from '../core/balance';
import { fightDetailed } from '../core/combat';
import { devilFrom, pickFreeDevil, setDevil } from '../core/devils';
import { makeNpc, patchRel, sendToPrison } from '../core/people';
import { check, gain, hintFor, num, register, setVar, type Ctx, type Scenario } from '../core/story';
import { moodFor, playerMental, resonance } from '../core/traits';
import type { ArtSpec, Mood } from '../core/types';
import { hashStr } from '../content/hash';
import { t } from '../content/strings';
import { DEVIL_STORIES } from './devilScenes';
import { MARKS } from './marks';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const name = (c: Ctx) => t(String(c.vars.devil));
const Name = (c: Ctx) => cap(name(c));
const fear = (c: Ctx) => c.s.devils[String(c.vars.devil)]?.fear ?? 40;
const me = (c: Ctx): Mood => moodFor(playerMental(c.s));
const lair = (c: Ctx) => DEVIL_STORIES[String(c.vars.devil)]?.lair ?? 'alley';
const res = (c: Ctx) => resonance(c.s, MARKS[String(c.vars.devil)]?.temper);
const pick = <T,>(c: Ctx, salt: string, xs: T[]) => xs[hashStr(`${salt}|${c.s.age}|${c.s.seed}|${c.vars.devil ?? ''}`) % xs.length];
const nm = (r: { family: string; given: string }) => `${r.family} ${r.given}`;

const devilArt = (c: Ctx, pose: ArtSpec['pose'], fx?: string[], mood?: Mood): ArtSpec => ({ bg: lair(c), devil: String(c.vars.devil), pose, actors: [{ id: 'player', mood: mood ?? me(c) }], fx });

// ================================================================ pursuit → contract

type Situation = 'massacre' | 'feeding' | 'cornered' | 'ritual';
const SITUATIONS: Situation[] = ['massacre', 'feeding', 'cornered', 'ritual'];

const SITUATION_TEXT: Record<Situation, (c: Ctx) => string> = {
  massacre: (c) => `You arrive thirty seconds too late. ${Name(c)} is in the middle of a crowd that used to be a bus queue. Three people are already dead. A fourth is crawling. Blood runs into the gutter in a thin bright line.\n\nThe devil lifts its head. Everyone else is running. You are the only one standing still.`,
  feeding: (c) => `You find ${name(c)} in a basement, hunched over what used to be someone, eating slowly, almost tenderly. It has not noticed you yet. When it is full, the files say, it becomes calm. Almost reasonable.`,
  cornered: (c) => `Bureau hunters have ${name(c)} pinned in a car park with chains and blessed spikes. It is bleeding and furious. As you pass, it sees you, and in a voice only you can hear it begs: "Free me, and I will give you anything."`,
  ritual: (c) => `In a shuttered karaoke bar, a circle of cultists chants over a summoning circle drawn in something dark. In the centre, ${name(c)} is taking shape. The cult leader turns to you with a delighted smile. "A volunteer," she says. "It needs a vessel."`,
};

const pursuit: Scenario = {
  id: 'pursuit',
  start: 'track',
  stages: {
    track: {
      title: (c) => `Tracking ${name(c)}`,
      text: (c) => `Rumours have been circling for weeks: ${DEVIL_STORIES[String(c.vars.devil)]?.epithet ?? 'a devil nobody can describe.'} People say it was last seen near ${lairName(lair(c))}.\n\nFinding a devil is easy. Finding it on your terms is not.`,
      art: (c) => ({ bg: lair(c), devil: String(c.vars.devil), pose: 'hidden', actors: [{ id: 'player', mood: me(c) }] }),
      options: [
        { label: 'Ask around the neighbourhood', hint: hintFor('looks', 40), run: (c) => track(c, 'looks', 40, 'An old woman at the tobacco stand tells you everything, in exchange for listening to her talk about her grandson for an hour.', 'People close their doors in your face. You go in blind.') },
        { label: 'Stake out its haunts for days', hint: hintFor('resolve', 45), run: (c) => track(c, 'resolve', 45, 'On the fourth night, cold and stiff, you see it. You know its routine now.', 'You fall asleep on the third night. When you wake, there are claw marks on the car door.') },
        { label: 'Follow the trail of blood and missing persons', hint: hintFor('smarts', 45), run: (c) => track(c, 'smarts', 45, 'You map every disappearance and find the centre. You arrive before it does.', 'The trail goes cold, then very warm, all at once.') },
      ],
    },
    situation: {
      title: (c) => `${Name(c)}`,
      text: (c) => SITUATION_TEXT[situation(c)](c) + (num(c, 'edge') > 0 ? '\n\nYou came prepared. You have the advantage.' : num(c, 'edge') < 0 ? '\n\nIt found you first. You are on the back foot.' : ''),
      art: (c) => devilArt(c, situation(c) === 'feeding' ? 'idle' : 'attack', situation(c) === 'massacre' || situation(c) === 'feeding' ? ['blood_heavy'] : situation(c) === 'ritual' ? ['fire'] : ['blood'], 'scared'),
      options: [
        {
          label: (c) => ({ massacre: 'Stand your ground and speak to it', feeding: 'Wait until it is sated, then speak', cornered: 'Cut its chains in exchange for a deal', ritual: 'Step into the circle as its vessel' })[situation(c)],
          hint: (c) => {
            const r = res(c);
            const diff = 25 + fear(c) * 0.5 - num(c, 'edge') * 10;
            return `${hintFor('resolve', diff, r.bonus)(c)}${r.why ? ` · ${r.why}` : ''}`;
          },
          run: (c) => {
            const sit = situation(c);
            const r = res(c);
            const ok = check(c, 'resolve', 25 + fear(c) * 0.5 - num(c, 'edge') * 10, r.bonus);
            if (sit === 'cornered') {
              c.s = { ...c.s, flags: { ...c.s.flags, freedDevil: true } };
              if (c.rng.chance(0.4)) c.s = { ...c.s, flags: { ...c.s.flags, criminalRecord: true }, notoriety: Math.max(0, c.s.notoriety - 5) };
            }
            if (sit === 'ritual') gain(c, { stats: { sanity: -8 } });
            if (ok) return { title: 'It listens', text: ({ massacre: 'You do not run. It finds that fascinating. It wipes its mouth and sits down among the bodies to talk.', feeding: 'You wait for an hour, listening to it chew. When it finally looks up, it is almost polite.', cornered: 'You cut the chains. The hunters shout. The devil wraps you in shadow and you are both somewhere else.', ritual: 'You step into the circle. The cultists scream with joy. It pours into you, then pauses, curious, and decides to bargain instead.' } as const)[sit], art: devilArt(c, 'offer', sit === 'massacre' ? ['blood_heavy'] : undefined), chain: { scenario: 'contract', vars: { devil: c.vars.devil, ctx: sit, discount: sit === 'feeding' || sit === 'cornered' ? 1 : 0 } } };
            gain(c, { stats: { health: -Math.round(6 + fear(c) * 0.15), sanity: -5 } });
            return { title: 'It is not in the mood', text: ({ massacre: 'You open your mouth to speak and it is already on you. You crawl away under a car while it finishes with the others.', feeding: 'You make a sound. It looks up with a mouth full of red, and then you are running.', cornered: 'You cut the first chain and it lashes out in blind fury. The hunters drag you away bleeding.', ritual: 'It takes one look inside you and recoils. The circle explodes. You wake up in the wreckage.' } as const)[sit], art: devilArt(c, 'attack', ['claws', 'blood'], 'scared') };
          },
        },
        {
          label: (c) => ({ massacre: 'Fight it to save the last survivor', feeding: 'Attack while it is distracted', cornered: 'Help the hunters finish it', ritual: 'Stop the ritual by force' })[situation(c)],
          hint: (c) => `Fight · edge ${num(c, 'edge') > 0 ? '+' : ''}${num(c, 'edge')}`,
          run: (c) => {
            const sit = situation(c);
            const bonus = num(c, 'edge') * 8 + (sit === 'cornered' ? 25 : sit === 'feeding' ? 12 : 0);
            const d = devilFrom(String(c.vars.devil), fear(c));
            const r = fightDetailed(c.s, d, c.rng, 'hunt', bonus, false);
            c.s = r.state;
            if (!r.won) return { title: `${Name(c)} wins`, text: 'You are not enough. You barely escape with your life.', art: devilArt(c, 'attack', ['claws', 'blood_heavy'], 'scared') };
            gain(c, { notoriety: sit === 'massacre' ? 6 : 3, stats: { sanity: sit === 'massacre' ? 3 : 0 } });
            return { title: `${Name(c)} is dead`, text: sit === 'massacre' ? 'You kill it with the last survivor still clinging to your leg. Later, at the hospital, she will not let go of your hand.' : sit === 'cornered' ? 'Together with the hunters, you finish it. They share the bounty with you and remember your name.' : sit === 'ritual' ? 'You break the circle and the half-formed devil with it. The cultists scatter into the night.' : 'It dies with its mouth still full.', art: devilArt(c, 'dead', ['slash', 'blood_heavy'], 'angry') };
          },
        },
        {
          label: 'Back away and let it go',
          run: (c) => {
            gain(c, { stats: { sanity: situation(c) === 'massacre' ? -8 : -2 } });
            return { text: situation(c) === 'massacre' ? 'You walk away. You hear the fourth person stop crawling. You will hear it for years.' : 'You leave it be. Some doors are better left closed.', art: { bg: 'street_night', actors: [{ id: 'player', mood: 'sad' }] } };
          },
        },
      ],
    },
  },
};

function situation(c: Ctx): Situation {
  return (c.vars.sit as Situation) ?? pick(c, 'sit', SITUATIONS);
}

function track(c: Ctx, stat: 'looks' | 'resolve' | 'smarts', diff: number, ok: string, bad: string) {
  setVar(c, 'sit', pick(c, 'sit', SITUATIONS));
  if (check(c, stat, diff)) {
    setVar(c, 'edge', 1);
    return { text: ok, next: 'situation' };
  }
  setVar(c, 'edge', -1);
  gain(c, { stats: { health: -3, sanity: -2 } });
  return { text: bad, next: 'situation' };
}

const LAIR_NAMES: Record<string, string> = {
  street_night: 'the back streets', street_rain: 'the crossing by the station', alley: 'the old market alleys', hospital: 'the hospital', elevator: 'the Kagami Tower', office: 'the business district',
  shrine: 'the shrine on the hill', rooftop: 'the towers downtown', river: 'the Amano Bridge', subway: 'Morikawa Station', apartment: 'an abandoned apartment block', burning: 'the old wooden quarter',
  ruins: 'the ruined district', graveyard: 'the Kurosawa cemetery', void: 'the place where the streetlights end', bureau: 'a government building that never sleeps',
};
const lairName = (k: string) => LAIR_NAMES[k] ?? 'the city';

// ================================================================ the Bureau forces a contract

const captive: Scenario = {
  id: 'captive',
  start: 'main',
  stages: {
    main: {
      title: 'The basement',
      text: (c) => `Two senior hunters escort you to the sub-basement without a word. In a concrete room, under a single bulb, ${name(c)} hangs in chains, beaten half to death. "We caught it," says the older one. "Somebody has to hold its leash. Congratulations."\n\nThe younger one will not look at you. On the wall, there are scratch marks at the height of a person's hands.`,
      art: (c) => ({ bg: 'prison', devil: String(c.vars.devil), pose: 'hurt', actors: [{ id: 'player', mood: me(c) }], fx: ['blood'] }),
      options: [
        { label: 'Do as you are told', run: (c) => ({ text: 'You step forward. The chains rattle. The devil looks up at you with something almost like pity.', chain: { scenario: 'contract', vars: { devil: c.vars.devil, ctx: 'captive', forced: 1 } } }) },
        {
          label: 'Ask to speak to it alone first',
          hint: (c) => {
            const r = res(c);
            return `${hintFor('looks', 35 + fear(c) * 0.3, r.bonus)(c)}${r.why ? ` · ${r.why}` : ''}`;
          },
          run: (c) => {
            if (check(c, 'looks', 35 + fear(c) * 0.3, res(c).bonus)) return { title: 'An understanding', text: 'The hunters give you five minutes. You sit with it in the dark. You talk about being trapped, about having no choice. When the hunters come back, it has agreed to a gentler price.', chain: { scenario: 'contract', vars: { devil: c.vars.devil, ctx: 'captive', forced: 1, discount: 1 } } };
            gain(c, { stats: { sanity: -4 } });
            return { title: 'It spits at you', text: 'It does not want to talk. It wants to know what you taste like.', chain: { scenario: 'contract', vars: { devil: c.vars.devil, ctx: 'captive', forced: 1, discount: 0 } } };
          },
        },
        {
          label: 'Free it and run',
          hint: hintFor('strength', 55),
          run: (c) => {
            c.s = setDevil(c.s, String(c.vars.devil), { status: 'free' });
            if (check(c, 'strength', 55)) {
              c.s = { ...c.s, flags: { ...c.s.flags, freedDevil: true } };
              gain(c, { notoriety: -5, stats: { resolve: 4 } });
              return { title: 'Treason', text: 'You smash the chains with a fire extinguisher. The devil is gone in a heartbeat, and so are you. Nobody can prove it was deliberate. Everybody knows it was.', art: { bg: 'prison', actors: [{ id: 'player', mood: 'angry' }], fx: ['sparks'] } };
            }
            c.s = sendToPrison(c.s, 3);
            return { title: 'Arrested', text: 'You get one chain off before they tackle you. Releasing a captive devil is a crime. You are given three years.', art: { bg: 'prison', actors: [{ id: 'player', mood: 'sad' }], fx: ['cuffs'] } };
          },
        },
      ],
    },
  },
};

// ================================================================ a devil at your deathbed

const deathbed: Scenario = {
  id: 'deathbed',
  start: 'main',
  stages: {
    main: {
      title: 'The edge',
      text: (c) => `The machines are beeping too slowly. Your body is a list of failures. The nurse leaves, and when the door closes, someone is sitting on the edge of your bed who was not there before.\n\nIt is ${name(c)}. "You are dying," it says, quite gently. "I could stop that."`,
      art: (c) => ({ bg: 'hospital', devil: String(c.vars.devil), pose: 'offer', actors: [{ id: 'player', mood: 'sad' }] }),
      options: [
        { label: 'Listen to its offer', run: (c) => ({ text: 'You nod. It is the only movement you have left.', chain: { scenario: 'contract', vars: { devil: c.vars.devil, ctx: 'deathbed', deathbed: 1 } } }) },
        {
          label: 'Refuse, and fight to live on your own',
          hint: hintFor('resolve', 60),
          run: (c) => {
            if (check(c, 'resolve', 60)) {
              gain(c, { stats: { health: 25, resolve: 4 } });
              return { title: 'Not today', text: 'You tell it to get out. It shrugs and leaves. In the morning the doctors call your recovery a miracle. You know it was stubbornness.', art: { bg: 'hospital', actors: [{ id: 'player', mood: 'happy' }] } };
            }
            gain(c, { stats: { health: -5 } });
            return { title: 'Slipping', text: 'You refuse. It waits politely while your heartbeat slows. "I will be here," it says, "if you change your mind."', art: { bg: 'hospital', devil: String(c.vars.devil), pose: 'idle', actors: [{ id: 'player', mood: 'scared' }] } };
          },
        },
        {
          label: 'Call the person you love most',
          show: (c) => c.s.relationships.some((r) => r.alive && r.bond > 30 && r.role !== 'devil_companion'),
          run: (c) => {
            const r = [...c.s.relationships].filter((x) => x.alive && x.role !== 'devil_companion').sort((a, b) => b.bond - a.bond)[0];
            c.s = patchRel(c.s, r.id, { bond: Math.min(100, r.bond + 15) });
            gain(c, { stats: { health: 12, sanity: 10 } });
            return { title: 'Someone comes', text: `${r.given} comes and holds your hand all night. The devil watches from the corner, then leaves without a word. Maybe it does not like an audience.`, art: { bg: 'hospital', actors: [{ id: 'player', mood: 'sad' }, { id: r.id, mood: 'sad' }] } };
          },
        },
      ],
    },
  },
};

// ================================================================ rogue devil hunters

const rogueAmbush: Scenario = {
  id: 'rogue.ambush',
  start: 'main',
  stages: {
    main: {
      title: 'Rogue hunters',
      text: (c) => {
        const what = c.s.contracts.length ? `your contract with ${t(c.s.contracts[0].concept)}` : c.s.species !== 'human' ? 'the devil heart in your chest' : 'your bounty money';
        return `Three figures step out of the alley mouth, wearing Bureau coats with the badges torn off. Rogue hunters, the kind who hunt people with devils inside them and sell the pieces. The leader has a chainsaw-toothed machete and a bored expression.\n\n"We heard about ${what}," she says. "Hand it over, or we take it the slow way."`;
      },
      art: (c) => ({ bg: 'alley', actors: [{ id: 'player', mood: me(c) }, { id: 'stranger', mood: 'smirk', look: hashStr(`rogue${c.s.age}`), gender: 'f' }] }),
      options: [
        {
          label: 'Fight all three',
          hint: (c) => `Fight · ${Math.round(100 / (1 + Math.exp(-((c.s.stats.strength * 0.55 + c.s.stats.resolve * 0.35 + c.s.contracts.reduce((a, x) => a + x.power, 0)) - 70) / 14)))}% win`,
          run: (c) => {
            const r = fightDetailed(c.s, devilFrom('fear.hounds', 50), c.rng, 'ambush', 0, false);
            c.s = r.state;
            if (r.won) return { title: 'Three on one', text: 'You put all three of them on the ground. The leader looks up at you, bleeding. "Who ARE you?"', next: 'aftermath', art: { bg: 'alley', actors: [{ id: 'player', mood: 'angry' }, { id: 'stranger', mood: 'scared', look: hashStr(`rogue${c.s.age}`), gender: 'f' }], fx: ['blood_heavy'] } };
            gain(c, { money: -Math.round(c.s.money * 0.3) });
            return { title: 'Robbed', text: 'They beat you unconscious and take everything they can carry. You wake up in the rain with your pockets empty.', art: { bg: 'alley', actors: [{ id: 'player', mood: 'sad' }], fx: ['blood_heavy', 'rain'] } };
          },
        },
        {
          label: 'Pay them off ($5,000)',
          show: (c) => c.s.money >= 5000,
          run: (c) => {
            gain(c, { money: -5000 });
            return { text: 'The leader counts the money twice. "Pleasure doing business." They melt back into the alley.', art: { bg: 'alley', actors: [{ id: 'player', mood: 'sad' }] } };
          },
        },
        {
          label: 'Talk your way out',
          hint: hintFor('smarts', 55),
          run: (c) => {
            if (check(c, 'smarts', 55)) return { title: 'A better target', text: 'You tell them about a richer target three streets over, with details. They believe you. It is even true.', art: { bg: 'alley', actors: [{ id: 'player', mood: 'smirk' }] } };
            gain(c, { stats: { health: -12 } });
            return { text: 'They are not interested in conversation. You get away, but not before the machete opens your arm.', art: { bg: 'alley', actors: [{ id: 'player', mood: 'scared' }], fx: ['blood'] } };
          },
        },
        {
          label: 'Ask to join them',
          hint: hintFor('resolve', 50),
          show: (c) => c.s.age >= 16,
          run: (c) => {
            if (check(c, 'resolve', 50)) {
              c.s = { ...c.s, flags: { ...c.s.flags, rogue: true } };
              return { title: 'One of them', text: 'The leader laughs, then stops laughing. "You\'ve got nerve. Fine. We meet Thursdays." You are a rogue hunter now.', art: { bg: 'bar', actors: [{ id: 'player', mood: 'smirk' }, { id: 'stranger', mood: 'smirk', look: hashStr(`rogue${c.s.age}`), gender: 'f' }] } };
            }
            gain(c, { stats: { health: -10 } });
            return { text: '"We don\'t recruit," she says, and hits you very hard.', art: { bg: 'alley', actors: [{ id: 'player', mood: 'scared' }], fx: ['blood'] } };
          },
        },
      ],
    },
    aftermath: {
      title: 'The rogue leader',
      text: 'She lies against the wall, machete out of reach. Her crew is groaning on the ground.',
      art: (c) => ({ bg: 'alley', actors: [{ id: 'player', mood: 'angry' }, { id: 'stranger', mood: 'scared', look: hashStr(`rogue${c.s.age}`), gender: 'f' }], fx: ['blood'] }),
      options: [
        { label: 'Hand them to the Bureau', run: (c) => { gain(c, { notoriety: 4, money: 3000 }); return { text: 'The Bureau pays a bounty on rogue hunters. You collect it.' }; } },
        { label: 'Let them go', run: (c) => { gain(c, { stats: { resolve: 2 } }); return { text: '"Get out of my city." They do.' }; } },
        { label: 'Take their weapons and money', run: (c) => { gain(c, { money: 4000, stats: { sanity: -2 } }); c.s = { ...c.s, flags: { ...c.s.flags, criminalRecord: c.s.flags.criminalRecord || c.rng.chance(0.2) } }; return { text: 'You take everything they have. It feels like justice. Mostly.' }; } },
      ],
    },
  },
};

const heist: Scenario = {
  id: 'rogue.heist',
  start: 'plan',
  stages: {
    plan: {
      title: 'A job',
      text: 'Your rogue crew has a job: a Bureau evidence locker full of devil parts, worth a fortune on the black market. Getting in is the easy part.',
      art: (c) => ({ bg: 'bar', actors: [{ id: 'player', mood: me(c) }, { id: 'stranger', mood: 'smirk', look: hashStr(`rogue${c.s.seed}`), gender: 'f' }] }),
      options: [
        { label: 'Plan every detail', hint: hintFor('smarts', 50), run: (c) => heistStep(c, 'smarts', 50, 'Your plan is perfect. Guard rotations, camera blind spots, everything.', 'Your plan has a hole in it. You do not know where.', 'execute') },
        { label: 'Go in fast and loud', hint: hintFor('strength', 50), run: (c) => heistStep(c, 'strength', 50, 'You hit the building like a truck.', 'The front door is reinforced. So much for loud.', 'execute') },
        { label: 'Back out', run: () => ({ text: 'You tell the crew you are out. They are not happy, but they let you walk.' }) },
      ],
    },
    execute: {
      title: 'The locker',
      text: 'Inside the evidence locker: jars of devil eyes, a severed claw still twitching, a heart in a glass case that beats when you look at it. An alarm starts to wail.',
      art: () => ({ bg: 'bureau', actors: [{ id: 'player', mood: 'scared' }], fx: ['sparks'] }),
      options: [
        { label: 'Grab the heart', hint: hintFor('resolve', 55), run: (c) => heistStep(c, 'resolve', 55, 'You snatch the beating heart. It is warm, and it whispers to you.', 'The case is wired. The heart screams as the lid opens.', 'escape', 25000) },
        { label: 'Grab whatever is closest', hint: hintFor('smarts', 40), run: (c) => heistStep(c, 'smarts', 40, 'You sweep three jars into your bag and run.', 'You fumble the jars. Glass everywhere.', 'escape', 9000) },
      ],
    },
    escape: {
      title: 'Getaway',
      text: 'Sirens everywhere. Bureau hunters are pouring into the building.',
      art: () => ({ bg: 'street_night', actors: [{ id: 'player', mood: 'scared' }], fx: ['sparks'] }),
      options: [
        {
          label: 'Run for the van',
          hint: hintFor('resolve', 45),
          run: (c) => {
            if (check(c, 'resolve', 45, num(c, 'heat') * -10)) {
              gain(c, { money: num(c, 'loot') });
              c.s = { ...c.s, flags: { ...c.s.flags, criminalRecord: true } };
              return { title: 'Clean getaway', text: `You make it. Your cut is $${num(c, 'loot').toLocaleString()}.`, art: { bg: 'street_night', actors: [{ id: 'player', mood: 'smirk' }] } };
            }
            c.s = sendToPrison(c.s, c.rng.int(3, 8));
            return { title: 'Caught', text: 'A hunter tackles you ten metres from the van. The crew drives off without you.', art: { bg: 'prison', actors: [{ id: 'player', mood: 'sad' }], fx: ['cuffs'] } };
          },
        },
        {
          label: 'Ditch the loot and hide',
          run: (c) => {
            gain(c, { stats: { sanity: -3 } });
            return { text: 'You drop everything and hide in a dumpster for six hours. You get away with nothing but your freedom.', art: { bg: 'alley', actors: [{ id: 'player', mood: 'sad' }] } };
          },
        },
      ],
    },
  },
};

function heistStep(c: Ctx, stat: 'smarts' | 'strength' | 'resolve', diff: number, ok: string, bad: string, next: string, loot?: number) {
  if (loot) setVar(c, 'loot', loot);
  if (check(c, stat, diff)) return { text: ok, next };
  setVar(c, 'heat', num(c, 'heat') + 1);
  return { text: bad, next };
}

// ================================================================ Bureau divisions

const DIVISIONS = {
  first: { title: 'Division 1', text: 'The elite. Spotless records, top contracts, fastest promotions. They do not forgive mistakes.' },
  fourth: { title: 'Special Division 4', text: 'The experimental unit. Fiends, hybrids and contractors with nothing to lose. They work in pairs, and they die young.' },
  intel: { title: 'Intelligence', text: 'Files, surveillance, interrogations. Fewer fights, more secrets.' },
} as const;

const divisionAssign: Scenario = {
  id: 'division.assign',
  start: 'main',
  stages: {
    main: {
      title: 'Assignment',
      text: () => `Your file has been reviewed. Three divisions have asked for you. You get to choose, which almost never happens.\n\n${Object.values(DIVISIONS).map((d) => `${d.title}: ${d.text}`).join('\n\n')}`,
      art: (c) => ({ bg: 'bureau', actors: [{ id: 'player', mood: me(c) }] }),
      options: [
        { label: 'Division 1', hint: hintFor('strength', 55), run: (c) => { c.s = { ...c.s, flags: { ...c.s.flags, div_first: true } }; c.s = { ...c.s, career: { ...c.s.career, performance: Math.min(100, c.s.career.performance + 15) } }; return { title: 'Division 1', text: 'You get a crisp new badge and a locker next to people who have killed devils you have only read about.' }; } },
        {
          label: 'Special Division 4',
          run: (c) => {
            const [p, s] = makeNpc(c.s, c.rng, { role: 'friend', bond: 25, trait: c.rng.pick(['violent', 'cheerful', 'reckless', 'loyal'] as const), ageOffset: c.rng.int(-2, 4) });
            c.s = { ...s, flags: { ...s.flags, div_fourth: true } };
            setVar(c, 'npc', p.id);
            return { title: 'Special Division 4', text: `Your new partner is ${nm(p)}. ${p.given} has horns, or something like them, and a habit of eating raw meat at their desk. "Don't die on me," ${p.given} says. "The last three did."`, art: { bg: 'bureau', actors: [{ id: 'player', mood: me(c) }, { id: p.id, mood: 'smirk' }] } };
          },
        },
        { label: 'Intelligence', hint: hintFor('smarts', 50), run: (c) => { c.s = { ...c.s, flags: { ...c.s.flags, div_intel: true } }; gain(c, { stats: { smarts: 3 } }); return { title: 'Intelligence', text: 'You get a desk, a clearance level, and access to files that make you lie awake at night.' }; } },
      ],
    },
  },
};

const MISSION_BRIEFS = [
  'A devil has nested in a primary school. The children were evacuated. One is still missing.',
  'A contractor has gone rogue and is selling devil-flesh pills in the red-light district.',
  'Something is eating the night shift at a fish market, one worker at a time.',
  'A cult is trying to summon something during the festival. Thousands of people will be there.',
];

const divisionMission: Scenario = {
  id: 'division.mission',
  start: 'brief',
  stages: {
    brief: {
      title: (c) => `Mission briefing: ${c.s.flags.div_first ? 'Division 1' : c.s.flags.div_fourth ? 'Special Division 4' : 'Intelligence'}`,
      text: (c) => `${pick(c, 'brief', MISSION_BRIEFS)}\n\nYour commanding officer slides the file across the desk. "In and out. No witnesses, no heroics."`,
      art: (c) => ({ bg: 'bureau', actors: [{ id: 'player', mood: me(c) }, ...partnerActor(c)] }),
      options: [
        { label: 'Study the file all night', hint: hintFor('smarts', 45), run: (c) => mission(c, 'smarts', 45, 'You find the detail everyone else missed.') },
        { label: 'Go in with your partner, back to back', hint: hintFor('resolve', 45), run: (c) => mission(c, 'resolve', 45, 'You and your partner move like one person.') },
        { label: 'Go in alone and fast', hint: hintFor('strength', 55), run: (c) => mission(c, 'strength', 55, 'You are through the door before anyone else is out of the van.') },
      ],
    },
    op: {
      title: 'The operation',
      text: (c) => `${Name(c)} is waiting for you. It is bigger than the file said. They always are.`,
      art: (c) => ({ bg: lair(c), devil: String(c.vars.devil), pose: 'attack', actors: [{ id: 'player', mood: 'angry' }, ...partnerActor(c)] }),
      options: [
        {
          label: 'Fight',
          hint: (c) => `Fight with your team · edge ${num(c, 'edge')}`,
          run: (c) => {
            const d = devilFrom(String(c.vars.devil), fear(c));
            const r = fightDetailed(c.s, d, c.rng, 'hunt', 15 + num(c, 'edge') * 8, false);
            c.s = r.state;
            setVar(c, 'won', r.won ? 1 : 0);
            return { title: r.won ? 'Mission accomplished' : 'Mission failed', text: r.won ? `${Name(c)} goes down. The team breathes again.` : `${Name(c)} tears through the team and escapes. Not everyone walks out.`, art: { bg: lair(c), devil: String(c.vars.devil), pose: r.won ? 'dead' : 'attack', actors: [{ id: 'player', mood: r.won ? 'smirk' : 'scared' }, ...partnerActor(c)], fx: r.won ? ['slash', 'blood_heavy'] : ['claws', 'blood_heavy'] }, next: 'after' };
          },
        },
      ],
    },
    after: {
      title: 'Debrief',
      text: (c) => (num(c, 'won') ? 'In the debrief, the commander asks who made the call that won it. Your partner made a mistake early that nearly got everyone killed.' : 'In the debrief, the commander wants someone to blame.'),
      art: (c) => ({ bg: 'bureau', actors: [{ id: 'player', mood: me(c) }, ...partnerActor(c)] }),
      options: [
        { label: 'Tell the truth', run: (c) => { gain(c, { stats: { resolve: 2 } }); c.s = { ...c.s, career: { ...c.s.career, performance: Math.min(100, c.s.career.performance + 8) } }; return { text: 'You tell it straight. The commander nods. Honesty is rare here.' }; } },
        { label: 'Cover for your partner', show: (c) => partnerActor(c).length > 0, run: (c) => { c.s = patchRel(c.s, String(c.vars.npc), { bond: 100 }); return { text: 'You take the blame. Your partner never forgets it.' }; } },
        { label: 'Take all the credit', run: (c) => { c.s = { ...c.s, career: { ...c.s.career, performance: Math.min(100, c.s.career.performance + 20) } }; if (c.vars.npc) c.s = patchRel(c.s, String(c.vars.npc), { bond: -40, role: 'rival' }); return { text: 'You take every bit of credit. It works. Your partner stops speaking to you.' }; } },
      ],
    },
  },
};

function partnerActor(c: Ctx) {
  const p = c.s.relationships.find((r) => r.id === c.vars.npc && r.alive);
  return p ? [{ id: p.id, mood: 'neutral' as Mood }] : [];
}

function mission(c: Ctx, stat: 'smarts' | 'resolve' | 'strength', diff: number, ok: string) {
  const [d, s] = pickFreeDevil(c.s, c.rng, 0.5);
  c.s = s;
  setVar(c, 'devil', d?.id ?? 'fear.hounds');
  if (!d) c.s = setDevil(c.s, 'fear.hounds', { status: 'free', fear: 30 });
  const partner = c.s.relationships.find((r) => r.alive && r.role === 'friend' && c.s.flags.div_fourth);
  if (partner) setVar(c, 'npc', partner.id);
  if (check(c, stat, diff)) {
    setVar(c, 'edge', 1);
    return { text: ok, next: 'op' };
  }
  setVar(c, 'edge', -1);
  return { text: 'It goes wrong almost immediately.', next: 'op' };
}

// ================================================================ life experiences

const firstKill: Scenario = {
  id: 'exp.first_kill',
  start: 'main',
  stages: {
    main: {
      title: 'Your first kill',
      text: 'That night you cannot sleep. You keep seeing the moment it stopped moving. Your hands are clean, but you keep washing them anyway.',
      art: () => ({ bg: 'apartment', actors: [{ id: 'player', mood: 'sad' }] }),
      options: [
        { label: 'Go drinking with other hunters', run: (c) => { gain(c, { stats: { sanity: 4, health: -2 } }); return { text: 'The veterans buy your drinks and tell you it gets easier. It is a lie, but a kind one.', art: { bg: 'bar', actors: [{ id: 'player', mood: 'happy' }] } }; } },
        { label: 'Pray at the shrine', run: (c) => { gain(c, { stats: { sanity: 6, resolve: 2 } }); return { text: 'You light incense for something that would have killed you. It helps more than you expected.', art: { bg: 'shrine', actors: [{ id: 'player', mood: 'neutral' }] } }; } },
        { label: 'Bury the feeling', run: (c) => { gain(c, { stats: { resolve: 4, sanity: -4 } }); return { text: 'You decide not to feel anything about it. That decision will cost you later.', art: { bg: 'apartment', actors: [{ id: 'player', mood: 'neutral' }] } }; } },
      ],
    },
  },
};

const nearDeath: Scenario = {
  id: 'exp.near_death',
  start: 'main',
  stages: {
    main: {
      title: 'Hospital',
      text: (c) => {
        const v = [...c.s.relationships].filter((r) => r.alive && r.bond > 20 && r.role !== 'devil_companion').sort((a, b) => b.bond - a.bond)[0];
        return `You spend three weeks in hospital, stitched together like a doll.${v ? ` ${nm(v)} visits every day, and pretends not to cry.` : ' Nobody visits.'} The ceiling tiles become very familiar.`;
      },
      art: (c) => {
        const v = [...c.s.relationships].filter((r) => r.alive && r.bond > 20 && r.role !== 'devil_companion').sort((a, b) => b.bond - a.bond)[0];
        return { bg: 'hospital', actors: [{ id: 'player', mood: 'sad' }, ...(v ? [{ id: v.id, mood: 'sad' as Mood }] : [])] };
      },
      options: [
        { label: 'Rest and recover properly', run: (c) => { gain(c, { stats: { health: 20, sanity: 4 } }); return { text: 'For once, you do as the doctors say. You leave stronger than you came in.' }; } },
        { label: 'Discharge yourself early', run: (c) => { gain(c, { stats: { health: 6, resolve: 3 } }); return { text: 'You sign yourself out against medical advice. There is work to do.' }; } },
        { label: 'Swear revenge on whatever did this', run: (c) => { gain(c, { stats: { health: 10, resolve: 5, sanity: -3 } }); return { text: 'You spend the nights planning exactly how you will repay it.' }; } },
      ],
    },
  },
};

const academy: Scenario = {
  id: 'exp.academy',
  start: 'main',
  stages: {
    main: {
      title: 'Hunter academy entrance exam',
      text: 'The Bureau\'s academy exam is a single afternoon. A real, captured devil, a sealed room, and a stopwatch. Most applicants just have to survive for a minute.',
      art: (c) => ({ bg: 'bureau', devil: 'fear.vending', pose: 'attack', actors: [{ id: 'player', mood: me(c) }] }),
      options: [
        { label: 'Survive by dodging', hint: hintFor('strength', 40), run: (c) => exam(c, 'strength', 40) },
        { label: 'Keep perfectly calm', hint: hintFor('resolve', 40), run: (c) => exam(c, 'resolve', 40) },
        { label: 'Find its weakness', hint: hintFor('smarts', 40), run: (c) => exam(c, 'smarts', 40) },
      ],
    },
  },
};

function exam(c: Ctx, stat: 'strength' | 'resolve' | 'smarts', diff: number) {
  if (check(c, stat, diff)) {
    c.s = { ...c.s, flags: { ...c.s.flags, scouted: true } };
    gain(c, { stats: { resolve: 3 } });
    return { title: 'Passed', text: 'The stopwatch clicks at sixty seconds and you are still standing. A Bureau scout writes your name down.', art: { bg: 'bureau', actors: [{ id: 'player', mood: 'happy' }] } as ArtSpec };
  }
  gain(c, { stats: { health: -8, sanity: -3 } });
  return { title: 'Failed', text: 'At thirty-eight seconds, they have to pull you out. There is always next year.', art: { bg: 'bureau', actors: [{ id: 'player', mood: 'sad' }], fx: ['blood'] } as ArtSpec };
}

register(pursuit, captive, deathbed, rogueAmbush, heist, divisionAssign, divisionMission, firstKill, nearDeath, academy);

export const _balance = BALANCE;
