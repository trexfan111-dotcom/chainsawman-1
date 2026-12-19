/**
 * Contract life: frequent scenes for anyone bound to a devil. Each one is written around
 * the devil you actually carry: its name, its attack, its temperament.
 */
import { registerVignette } from '../core/arcs';
import { kitOf, TIER_NAME } from '../core/bestiary';
import { setDevil } from '../core/devils';
import { check, gain, hintFor, register, type Ctx, type Scenario } from '../core/story';
import { moodFor, playerMental } from '../core/traits';
import type { ArtSpec, Contract, Deltas, GameState, Mood, StatKey } from '../core/types';
import { hashStr } from '../content/hash';
import { t } from '../content/strings';
import { MARKS } from './marks';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The contract a scene is about: fixed per scene and age so text stays consistent. */
function bound(s: GameState, salt: string): Contract | undefined {
  if (!s.contracts.length) return undefined;
  return s.contracts[hashStr(`${salt}|${s.age}`) % s.contracts.length];
}
const NONE: Contract = { devilId: '', concept: '', fear: 0, power: 0, payment: { kind: 'sanity', amount: 0 }, signedAge: 0 };
/** Remember which devil a scene is about, so it survives the contract ending mid-scene. */
const D = (c: Ctx, salt: string): Contract => {
  const key = (c.vars[`life:${salt}`] as string | undefined) ?? bound(c.s, salt)?.devilId;
  if (key && !c.vars[`life:${salt}`]) c.vars = { ...c.vars, [`life:${salt}`]: key };
  return c.s.contracts.find((x) => x.devilId === key) ?? (key ? { ...NONE, devilId: key, concept: key } : NONE);
};
const dn = (c: Ctx, salt: string) => (D(c, salt).devilId ? t(D(c, salt).devilId) : 'your devil');
const atk = (c: Ctx, salt: string) => kitOf(D(c, salt).devilId)?.attack[0] ?? 'its power';
const tierOf = (c: Ctx, salt: string) => kitOf(D(c, salt).devilId)?.tier ?? 1;
const pic = (c: Ctx, salt: string, bg: string, mood?: Mood, pose: ArtSpec['pose'] = 'idle', fx: string[] = []): ArtSpec => ({
  bg, devil: D(c, salt).devilId || undefined, pose, fx, actors: [{ id: 'player', mood: mood ?? moodFor(playerMental(c.s)) }],
});

type Opt = { label: (c: Ctx) => string; stat?: StatKey; diff?: number; ok: (c: Ctx) => string; bad?: (c: Ctx) => string; gain: Deltas | ((c: Ctx) => Deltas); loss?: Deltas; run?: (c: Ctx, ok: boolean) => void; mood?: Mood; fx?: string[] };

function vig(id: string, title: (c: Ctx) => string, bg: string, text: (c: Ctx) => string, opts: Opt[], ages: [number, number] = [16, 90], when?: (s: GameState) => boolean, weight = 1.6): Scenario {
  register({
    id: `life.${id}`, start: 'main', stages: { main: {
      title, text, art: (c) => pic(c, id, bg, 'scared', 'hidden'),
      options: opts.map((o) => ({
        label: o.label,
        hint: o.stat ? hintFor(o.stat, o.diff ?? 40) : undefined,
        run: (c: Ctx) => {
          const ok = o.stat ? check(c, o.stat, (o.diff ?? 40) - tierOf(c, id) * 3) : true;
          gain(c, ok ? (typeof o.gain === 'function' ? o.gain(c) : o.gain) : o.loss ?? {});
          o.run?.(c, ok);
          return { text: ok ? o.ok(c) : (o.bad ?? o.ok)(c), art: pic(c, id, bg, ok ? o.mood ?? 'happy' : 'sad', ok ? 'attack' : 'idle', o.fx) };
        },
      })),
    } },
  });
  registerVignette({ id: `life.${id}`, minAge: ages[0], maxAge: ages[1], weight, when: (s) => s.contracts.length > 0 && (!when || when(s)) });
  return { id: `life.${id}`, start: 'main', stages: {} };
}

vig('dare', () => 'Show us', 'bar', (c) => `It is late and everybody is drunk. Someone at the table knows you carry ${dn(c, 'dare')}, and now they all want to see it. "Go on," they chant. "Just a little bit. Just once."`, [
  { label: (c) => `Show them ${atk(c, 'dare')}, just a little`, stat: 'resolve', diff: 45, ok: (c) => `You let a sliver of ${dn(c, 'dare')} through. The glasses on the table shatter one by one. There is a long silence. Then everyone screams with delight, and you are a legend at this bar for ever.`, bad: () => `You let a sliver through, and it does not stop at a sliver. The bar is wrecked. Nobody is badly hurt. Nobody invites you out again.`, gain: { stats: { sanity: 4 }, notoriety: 2 }, loss: { stats: { sanity: -6 }, money: -2000 } },
  { label: () => 'Refuse, and change the subject', ok: () => 'You refuse. They boo you, then forget about it, then order another round. On the way home you feel the devil sulking inside you.', gain: { stats: { resolve: 2 } } },
  { label: () => 'Leave', ok: () => 'You walk out into the cold. Some things are not for parties.', gain: { stats: { sanity: 1 } } },
]);

vig('child', () => 'A child saw', 'park', (c) => `You used ${dn(c, 'child')} to deal with something in the park, quickly, quietly. You thought nobody saw. Then a little girl on the swings looks straight at you and asks, very seriously, "Are you a devil?"`, [
  { label: () => 'Tell her the truth, gently', ok: () => '"No," you say. "But I know some." She thinks about this, then gives you half her rice cracker, as if you look like you need it.', gain: { stats: { sanity: 5 } } },
  { label: () => 'Make it a magic trick', stat: 'smarts', diff: 35, ok: (c) => `You turn a flicker of ${atk(c, 'child')} into a little show. She claps. Her mother pulls her away, very fast, and looks back at you over her shoulder all the way home.`, bad: () => 'The trick goes wrong. She cries. Her mother screams. You leave the park before anyone calls the Bureau.', gain: { stats: { sanity: 3, looks: 1 } }, loss: { stats: { sanity: -5 } } },
  { label: () => 'Walk away fast', ok: () => 'You walk away without answering. You hear her asking her mother the same question all the way across the park.', gain: { stats: { sanity: -2 } } },
], [16, 90]);

vig('nightmare', () => 'It leaks', 'bedroom', (c) => `You wake at 3 a.m. to find ${dn(c, 'nightmare')} has been loose while you slept. The bedroom is wrecked. The neighbour is banging on the wall. ${MARKS[D(c, 'nightmare').devilId]?.echoes[0] ?? ''}`, [
  { label: () => 'Clean up and apologise to the neighbour', ok: () => 'You sweep up, then knock next door with a box of sweets. The neighbour takes one look at your face and decides not to ask.', gain: { stats: { sanity: -2 }, money: -400 } },
  { label: () => 'Sit up and talk to it until dawn', stat: 'resolve', diff: 50, ok: (c) => `You talk to ${dn(c, 'nightmare')} all night, the way you would talk to a frightened animal. By morning it is quiet. You think it was lonely.`, bad: () => 'It does not want to talk. It wants out. You do not sleep for a week.', gain: { stats: { resolve: 3, sanity: 2 } }, loss: { stats: { sanity: -8, health: -4 } } },
  { label: () => 'Get help from a Bureau counsellor', ok: () => 'The counsellor has seen worse. She gives you breathing exercises and a phone number. It helps, a little.', gain: { stats: { sanity: 6 }, money: -800 } },
]);

vig('requisition', () => 'Bureau paperwork', 'bureau', (c) => `A letter from the Public Safety Bureau: all private contracts with ${TIER_NAME[kitOf(D(c, 'req').devilId)?.tier ?? 1].toLowerCase()}-class devils must be registered. A clerk wants to know exactly what ${dn(c, 'req')} can do, and whether you would be willing to "lend" it on occasion.`, [
  { label: () => 'Register honestly', ok: () => 'You fill in every form. The clerk stamps them and thanks you. Three months later, a cheque arrives for "consultancy". You did nothing.', gain: { money: 3000, notoriety: 2 } },
  { label: () => 'Lie about what it can do', stat: 'smarts', diff: 50, ok: () => 'You describe a much weaker devil. The clerk believes you. Your file is boring, which is exactly how you want it.', bad: () => 'The clerk has a devil of her own that can taste lies. You are fined, heavily, and flagged.', gain: { stats: { smarts: 1 } }, loss: { money: -5000, notoriety: 3 } },
  { label: () => 'Tear up the letter', ok: () => 'You tear it up. Nothing happens for a year. Then two agents start following you to work, and do not try to hide it.', gain: { stats: { resolve: 2, sanity: -3 } } },
], [18, 90]);

vig('rescue', () => 'The crash', 'street_day', (c) => `A truck jackknifes on the road in front of you and rolls toward a bus stop full of people. You have perhaps two seconds. ${cap(dn(c, 'rescue'))} is right there, under your skin, waiting.`, [
  { label: (c) => `Use ${atk(c, 'rescue')}`, stat: 'resolve', diff: 40, ok: (c) => `${cap(atk(c, 'rescue'))} hits the truck, not the people. It stops a metre from the bus stop. Nobody dies. Somebody films it. By the evening news, you are a hero with your face blurred.`, bad: (c) => `${cap(atk(c, 'rescue'))} stops the truck, and also part of the bus stop. Two people are hurt. Everyone else is alive. It does not feel like a win.`, gain: { notoriety: 5, stats: { sanity: 6 } }, loss: { stats: { sanity: -8 }, notoriety: 2 }, fx: ['sparks'] },
  { label: () => 'Pull people out of the way by hand', stat: 'strength', diff: 50, ok: () => 'You drag three people clear with your own hands. The truck hits the empty shelter. Your arms ache for a week.', bad: () => 'You get two of them clear. The truck clips you, hard.', gain: { stats: { resolve: 3, sanity: 3 } }, loss: { stats: { health: -18 } } },
  { label: () => 'Freeze', ok: () => 'You freeze. The truck stops on its own, a metre short. Nobody is hurt. You do not sleep that night.', gain: { stats: { sanity: -4 } } },
]);

vig('collector', () => 'A buyer', 'bar', (c) => `A well-dressed man buys you a drink and slides a business card across the bar. He collects contracts. He would like to buy ${dn(c, 'collector')} from you. He has people, and ways, and a very large number in mind.`, [
  { label: () => 'Sell the contract', ok: (c) => `It takes one night and a ritual you will not describe. When you wake up, ${dn(c, 'collector')} is gone from you, and your bank balance has a new comma in it. You feel lighter, and emptier.`, gain: (c) => ({ money: 3000 * tierOf(c, 'collector') * tierOf(c, 'collector') + 2000, stats: { sanity: 4 } }),
    run: (c) => {
      const k = D(c, 'collector').devilId;
      c.s = setDevil({ ...c.s, contracts: c.s.contracts.filter((x) => x.devilId !== k), marks: c.s.marks.filter((m) => m.devil !== k) }, k, { status: 'free' });
    } },
  { label: () => 'Refuse', ok: () => 'He smiles and takes back his card. "Everyone sells, in the end," he says. You see him again, sometimes, across crowded rooms.', gain: { stats: { resolve: 2 } } },
  { label: (c) => `Let ${dn(c, 'collector')} answer him`, stat: 'resolve', diff: 45, ok: () => 'Something looks out through your eyes. The man\'s glass cracks in his hand. He leaves without his coat.', bad: () => 'It answers him too well. You spend the night at a police station explaining a broken jaw.', gain: { notoriety: 2, stats: { sanity: -2 } }, loss: { money: -3000, notoriety: 3 } },
], [18, 90], (s) => s.contracts.some((x) => kitOf(x.devilId) && !['fear.control', 'fear.chainsaw', 'fear.darkness', 'fear.death', 'fear.falling', 'fear.war', 'fear.famine', 'fear.gun'].includes(x.devilId)), 1);

vig('training', () => 'Training with it', 'rooftop', (c) => `On a rooftop at dawn, you try to learn what ${dn(c, 'training')} can really do. ${cap(atk(c, 'training'))} is strong, but it does not like being practised. It likes being used.`, [
  { label: () => 'Push it to the limit', stat: 'resolve', diff: 50, ok: () => 'By sunrise you can call it in half the time and stop it when you want. You are terrifying, and in control.', bad: () => 'It gets away from you. A water tank explodes. You pass out on the roof and wake up in the rain.', gain: { stats: { resolve: 3, strength: 2 }, notoriety: 1 }, loss: { stats: { health: -12, sanity: -4 } }, fx: ['sparks'] },
  { label: () => 'Practise small and careful', ok: () => 'Small, careful, boring. You make a little progress. The devil is bored. That is probably good.', gain: { stats: { resolve: 1, smarts: 1 } } },
]);

vig('partner_finds_out', () => 'They know', 'apartment', (c) => {
  const p = c.s.relationships.find((r) => r.alive && (r.role === 'partner' || r.role === 'spouse'));
  return `${p ? p.given : 'Your partner'} finds the contract mark on you while you sleep. In the morning, there is coffee on the table, and a very careful face. "How long," ${p?.gender === 'm' ? 'he' : 'she'} asks, "have you belonged to ${dn(c, 'partner')}?"`;
}, [
  { label: () => 'Tell them everything', stat: 'looks', diff: 40, ok: () => 'You tell them everything: the price, the reason, the nights. They are quiet for a long time. Then they take your hand. "Okay," they say. "Then we deal with it together."', bad: () => 'You tell them everything. They listen. Then they pack a bag, and say they need time.', gain: { stats: { sanity: 8 } }, loss: { stats: { sanity: -10 } },
    run: (c, ok) => { const p = c.s.relationships.find((r) => r.alive && (r.role === 'partner' || r.role === 'spouse')); if (p) c.s = { ...c.s, relationships: c.s.relationships.map((r) => (r.id === p.id ? { ...r, bond: Math.max(-100, Math.min(100, r.bond + (ok ? 15 : -25))) } : r)) }; } },
  { label: () => 'Lie', stat: 'smarts', diff: 55, ok: () => 'You lie well. They want to believe you. That is worse, somehow.', bad: () => 'You lie badly. They know. They stop asking, and something between you stops too.', gain: { stats: { sanity: -2 } }, loss: { stats: { sanity: -8 } } },
], [18, 90], (s) => s.relationships.some((r) => r.alive && (r.role === 'partner' || r.role === 'spouse')), 1.2);

vig('envy', () => 'A jealous hunter', 'alley', (c) => `A hunter from another squad corners you after work. He has heard about ${dn(c, 'envy')}. He has nothing like it, and he has decided that is your fault. He wants to see if you are as strong without it.`, [
  { label: () => 'Fight him fair, no devil', stat: 'strength', diff: 50, ok: () => 'You put him on the ground without your devil. He gets up, spits blood, and shakes your hand. You are not friends. You are something.', bad: () => 'He beats you, fairly, and walks off satisfied. Your pride hurts more than your ribs.', gain: { stats: { strength: 2, resolve: 2 } }, loss: { stats: { health: -14 } } },
  { label: (c) => `Show him ${atk(c, 'envy')}`, ok: () => 'You barely use it. He goes white and leaves. He never speaks to you again, and he tells everyone you are a monster.', gain: { notoriety: 2, stats: { sanity: -3 } }, fx: ['slash'] },
  { label: () => 'Walk away', ok: () => 'You walk away. He shouts after you. Nobody in the alley thinks less of you, except him.', gain: { stats: { resolve: 1 } } },
], [18, 70], (s) => s.career.track.startsWith('hunter'));

vig('whisper', () => 'It speaks', 'bedroom', (c) => `${cap(dn(c, 'whisper'))} speaks to you tonight, for the first time in months. It is not a demand. It just wants to talk. It asks what you are afraid of.`, [
  { label: () => 'Answer honestly', ok: () => 'You tell it. It listens with a devil\'s complete attention. When you finish, it says, "Me too," and goes quiet. You do not know what to do with that.', gain: { stats: { sanity: 4, resolve: 2 } } },
  { label: () => 'Ask what it is afraid of', stat: 'smarts', diff: 40, ok: () => 'It is quiet for a long time. Then it tells you. You will never repeat what it said to anyone.', bad: () => 'It laughs at you until you fall asleep, and you dream about the laugh.', gain: { stats: { smarts: 2, sanity: 2 } }, loss: { stats: { sanity: -5 } } },
  { label: () => 'Tell it to be quiet', ok: () => 'It goes quiet. You feel it sulking all week.', gain: {} },
]);

export const CONTRACT_LIFE = true;
