/**
 * Storylines born from battles. How a fight ended decides what follows:
 *  - escaped  → The One That Got Away: it hunts you, then a rematch.
 *  - spared   → A Debt of Mercy: the devil comes back to repay you, in its own way.
 *  - saved    → The Ones You Saved: someone you pulled from the fight finds you.
 *  - wounded  → Scar Tissue: recovering from a fight that nearly killed you.
 *  - big kill → Famous: what killing a Dread-class devil or worse does to a life.
 */
import { registerArc } from '../core/arcs';
import { makeNpc } from '../core/people';
import { check, gain, hintFor, register, setVar, type Ctx, type Scenario } from '../core/story';
import type { ArcState, GameState } from '../core/types';
import { t } from '../content/strings';
import { DEVIL_STORIES } from './devilScenes';

export interface BattleRecord {
  devil: string;
  end: 'win' | 'loss' | 'dead' | 'fled' | 'spared' | 'escaped' | 'deal';
  saved: number;
  taken: number;
  rounds: number;
  lost?: string;
  tier: number;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const D = (c: Ctx) => t(String(c.vars.devil));
const Dn = (c: Ctx) => cap(D(c));
const status = (c: Ctx) => c.s.devils[String(c.vars.devil)]?.status ?? 'free';
const lair = (c: Ctx) => DEVIL_STORIES[String(c.vars.devil)]?.lair ?? 'street_night';
const end = (c: Ctx) => { c.s = { ...c.s, arcs: c.s.arcs.map((a) => (a.id === c.vars.arc ? { ...a, done: true } : a)) }; };

function add(s: GameState, kind: string, vars: Record<string, string | number>, gap: number): GameState {
  if (s.arcs.some((a) => !a.done && a.id.startsWith(`${kind}#`))) return s; // one at a time per kind
  const arc: ArcState = { id: `${kind}#${s.age}#${vars.devil ?? ''}`, chapter: 0, nextAge: s.age + gap, vars };
  return { ...s, arcs: [...s.arcs, arc] };
}

/** Called at the end of every battle. */
export function spawnBattleStories(s: GameState, r: BattleRecord): GameState {
  if (!s.alive || s.stats.health <= 0 || r.end === 'dead') return s;
  let n = s;
  if (r.end === 'escaped') n = add(n, 'bs.grudge', { devil: r.devil }, 1);
  if (r.end === 'spared') n = add(n, 'bs.mercy', { devil: r.devil }, 2);
  if (r.saved > 0) n = add(n, 'bs.saved', { devil: r.devil, saved: r.saved }, 1);
  if (r.lost || r.taken >= 35 || r.end === 'loss') n = add(n, 'bs.scar', { devil: r.devil, lost: r.lost ?? '', taken: r.taken }, 1);
  if (r.end === 'win' && r.tier >= 3) n = add(n, 'bs.fame', { devil: r.devil, tier: r.tier }, 1);
  return n;
}

// ============================================================ The One That Got Away

const grudge: Scenario[] = [
  {
    id: 'bs.grudge.1', start: 'main', stages: { main: {
      title: 'It remembers you',
      text: (c) => (status(c) === 'free'
        ? `Since ${D(c)} escaped, things have been happening near you. Claw marks on your door. Black blood on your windowsill. A neighbour\'s dog, gone. It is healing, and it is learning where you live.`
        : `You keep expecting ${D(c)} to come back for you. Then you hear it is gone for good. You are not sure whether to be relieved.`),
      art: (c) => ({ bg: 'apartment', devil: status(c) === 'free' ? String(c.vars.devil) : undefined, pose: 'hidden', actors: [{ id: 'player', mood: 'scared' }], fx: ['claws'] }),
      options: [
        { label: 'Prepare for it', show: (c) => status(c) === 'free', hint: hintFor('smarts', 40), run: (c) => { if (check(c, 'smarts', 40)) { setVar(c, 'ready', 1); c.s = { ...c.s, arcs: c.s.arcs.map((a) => (a.id === c.vars.arc ? { ...a, vars: { ...a.vars, ready: 1 } } : a)) }; c.s = { ...c.s, devils: { ...c.s.devils, [String(c.vars.devil)]: { ...c.s.devils[String(c.vars.devil)], known: true } } }; return { text: 'You study every trace it leaves. By the end of the month you know how it moves when it is hurt, and where it sleeps.' }; } gain(c, { stats: { sanity: -5 } }); return { text: 'You try to prepare, and mostly just stop sleeping.' }; } },
        { label: 'Move somewhere else for a while', show: (c) => status(c) === 'free', run: (c) => { gain(c, { money: -1500, stats: { sanity: 2 } }); return { text: 'You stay with a friend across the city. It does not stop it. It just makes it angrier.' }; } },
        { label: 'Let it go', show: (c) => status(c) !== 'free', run: (c) => { end(c); return { text: 'You let it go. Some fights end without an ending.' }; } },
      ],
    } },
  },
  {
    id: 'bs.grudge.2', start: 'main', stages: { main: {
      title: 'The rematch',
      text: (c) => (status(c) === 'free' ? `It comes back healed and bigger, scarred where you hurt it. ${Dn(c)} does not want a fight this time. It wants you.` : `${Dn(c)} never came back. You still check the windowsill every morning.`),
      art: (c) => ({ bg: lair(c), devil: status(c) === 'free' ? String(c.vars.devil) : undefined, pose: 'attack', actors: [{ id: 'player', mood: 'angry' }] }),
      options: [
        { label: 'Finish what you started', show: (c) => status(c) === 'free', run: (c) => { end(c); const fear = (c.s.devils[String(c.vars.devil)]?.fear ?? 40) + 10; return { text: 'This time, one of you is not walking away.', chain: { scenario: 'battle', vars: rematchVars(c, fear) } }; } },
        { label: 'Go on', show: (c) => status(c) !== 'free', run: (c) => { end(c); return { text: 'You go on.' }; } },
      ],
    } },
  },
];

function rematchVars(c: Ctx, fear: number) {
  // imported lazily to avoid a module cycle with battle.ts
  const dmax = 3 + Math.min(5, Math.round(fear / 22));
  return { devil: String(c.vars.devil), fear, src: 'hunt', adv: c.vars.ready ? 2 : 0, dmax, dhp: dmax, round: 0, move: 'heavy', focus: 0, taken: 0, saved: 0, noEscape: 1 };
}

// ============================================================ A Debt of Mercy

const mercy: Scenario[] = [
  {
    id: 'bs.mercy.1', start: 'main', stages: { main: {
      title: 'A gift on the doorstep',
      text: (c) => (status(c) === 'free'
        ? `Something has been left on your doorstep: a bundle of black feathers, a fistful of old coins, a human tooth wrapped in a leaf. You know who it is from. ${Dn(c)} has not forgotten that you let it live.`
        : 'You find a strange bundle on your doorstep, damp and old. Whatever left it is gone now.'),
      art: (c) => ({ bg: 'apartment', devil: status(c) === 'free' ? String(c.vars.devil) : undefined, pose: 'hidden', actors: [{ id: 'player', mood: 'neutral' }] }),
      options: [
        { label: 'Keep the gift', run: (c) => { gain(c, { money: 1200, stats: { sanity: 2 } }); return { text: 'The coins are very old, and very valuable. The tooth you bury in the garden. It seems polite.' }; } },
        { label: 'Leave something in return', show: (c) => status(c) === 'free', run: (c) => { gain(c, { stats: { sanity: 4 } }); c.s = { ...c.s, arcs: c.s.arcs.map((a) => (a.id === c.vars.arc ? { ...a, vars: { ...a.vars, kind: 1 } } : a)) }; return { text: 'You leave a bowl of rice and a candle on the step. In the morning, the rice is gone, and the candle is still burning.' }; } },
      ],
    } },
  },
  {
    id: 'bs.mercy.2', start: 'main', stages: { main: {
      title: 'Repaid',
      text: (c) => (status(c) === 'free'
        ? `Years later, in the worst moment of a bad night, something you are fighting suddenly screams and goes down, torn apart from behind. Standing over it, scarred and huge, is ${D(c)}. It looks at you. Then it is gone. The debt is paid.`
        : 'Years later, in the worst moment of a bad night, you wonder whether anything is still out there watching your back. Nothing comes. You get out on your own.'),
      art: (c) => ({ bg: 'street_night', devil: status(c) === 'free' ? String(c.vars.devil) : undefined, pose: 'idle', actors: [{ id: 'player', mood: 'scared' }], fx: ['blood_heavy'] }),
      options: [
        { label: 'Thank it, out loud, to the dark', run: (c) => { end(c); gain(c, { stats: { sanity: 8, health: 10 } }); return { text: 'You say thank you to the empty street. Something, far off, makes a sound that might be a reply.' }; } },
        { label: 'Wonder what you owe it now', run: (c) => { end(c); gain(c, { stats: { sanity: 3, health: 10 } }); return { text: 'You wonder about that for years. It never asks.' }; } },
      ],
    } },
  },
];

// ============================================================ The Ones You Saved

const saved: Scenario[] = [
  {
    id: 'bs.saved.1', start: 'main', stages: { main: {
      title: 'Someone you saved',
      text: (c) => `A stranger stops you in the street and grips your hands. You do not recognise them. They recognise you: you pulled them out of the way of ${D(c)}${Number(c.vars.saved) > 1 ? ', them and others,' : ''} and they have been looking for you ever since. They want to buy you dinner. They will not take no for an answer.`,
      art: () => ({ bg: 'street_day', actors: [{ id: 'player', mood: 'happy' }, { id: 'stranger', mood: 'happy', look: 777, gender: 'f' }] }),
      options: [
        { label: 'Let them', run: (c) => { const [p, s] = makeNpc(c.s, c.rng, { role: 'friend', bond: 55, ageOffset: c.rng.int(-10, 15) }); c.s = s; c.s = { ...c.s, arcs: c.s.arcs.map((a) => (a.id === c.vars.arc ? { ...a, vars: { ...a.vars, npc: p.id } } : a)) }; gain(c, { stats: { sanity: 6 } }); return { text: `${p.given} talks all through dinner about the life they have had since that day: a new job, a wedding, a garden. "All of it," ${p.gender === 'f' ? 'she' : 'he'} says, "because of you." You do not know what to say. You do not need to.` }; } },
        { label: 'Say you were just doing your job', run: (c) => { end(c); gain(c, { stats: { sanity: 3 } }); return { text: 'They nod, and do not believe you, and hug you anyway.' }; } },
      ],
    } },
  },
  {
    id: 'bs.saved.2', start: 'main', stages: { main: {
      title: 'Paying it forward',
      text: (c) => {
        const p = c.s.relationships.find((r) => r.id === c.vars.npc);
        return p ? `${p.given} calls with news: ${p.gender === 'f' ? 'she' : 'he'} has signed up as a Bureau volunteer, helping evacuate people during devil attacks. "Someone has to do for them what you did for me."` : 'You hear, second-hand, that someone you saved has become a volunteer, helping evacuate people during attacks.';
      },
      art: () => ({ bg: 'bureau', actors: [{ id: 'player', mood: 'happy' }] }),
      options: [
        { label: 'Be proud of them', run: (c) => { end(c); gain(c, { stats: { sanity: 8, resolve: 2 } }); return { text: 'You go to their first training day and stand at the back, and clap louder than anyone.' }; } },
        { label: 'Worry about them', run: (c) => { end(c); gain(c, { stats: { sanity: 2 } }); return { text: 'You give them every piece of advice you have, twice. They listen to all of it, patiently, the way you listen to a parent.' }; } },
      ],
    } },
  },
];

// ============================================================ Scar Tissue

const scar: Scenario[] = [
  {
    id: 'bs.scar.1', start: 'main', stages: { main: {
      title: 'Scar tissue',
      text: (c) => `The fight with ${D(c)} left more than wounds. ${c.vars.lost ? `You are learning to live without your ${t('partName.' + String(c.vars.lost))}.` : 'Your body healed wrong in places.'} You wake up at 3 a.m. with your heart pounding, sure it is in the room.`,
      art: () => ({ bg: 'hospital', actors: [{ id: 'player', mood: 'sad' }], fx: ['wound'] }),
      options: [
        { label: 'Do the physical therapy, every day', hint: hintFor('resolve', 45), run: (c) => { if (check(c, 'resolve', 45)) { gain(c, { stats: { strength: 3, health: 8 } }); return { text: 'Every day, the same boring, painful exercises. After six months, you are stronger than before.' }; } gain(c, { stats: { health: 3, sanity: -3 } }); return { text: 'You skip sessions. You tell yourself you are fine. You are mostly fine.' }; } },
        { label: 'Talk to someone about the nightmares', run: (c) => { gain(c, { stats: { sanity: 8 }, money: -600 }); return { text: 'A Bureau counsellor with a scar across her own throat listens to all of it. "It gets quieter," she says. "It never gets silent. Quieter is enough."' }; } },
        { label: 'Get back out there', run: (c) => { gain(c, { stats: { resolve: 3, sanity: -4 } }); return { text: 'You go back out before you are ready. Your hands shake for the first month. Then they stop.' }; } },
      ],
    } },
  },
  {
    id: 'bs.scar.2', start: 'main', stages: { main: {
      title: 'The scar, years later',
      text: (c) => `A child on the train stares at your scar. Her mother tries to shush her. "Did a devil do that?" she asks. It was ${D(c)}.`,
      art: () => ({ bg: 'train', actors: [{ id: 'player', mood: 'neutral' }, { id: 'stranger', mood: 'happy', look: 4242, gender: 'f' }] }),
      options: [
        { label: 'Tell her the story', run: (c) => { end(c); gain(c, { stats: { sanity: 5 } }); return { text: 'You tell her, leaving out the worst parts. Her eyes get bigger and bigger. At her stop, she salutes you.' }; } },
        { label: '"I fell off my bike."', run: (c) => { end(c); gain(c, { stats: { sanity: 2 } }); return { text: 'She does not believe you for a second. You wink. She grins.' }; } },
      ],
    } },
  },
];

// ============================================================ Famous

const fame: Scenario[] = [
  {
    id: 'bs.fame.1', start: 'main', stages: { main: {
      title: 'Famous',
      text: (c) => `Word gets around that you killed ${D(c)}. A journalist wants an interview. A collector wants a piece of the body. A hunter you have never met wants to fight you, to prove something. Strangers recognise you on the train.`,
      art: () => ({ bg: 'street_day', actors: [{ id: 'player', mood: 'smirk' }] }),
      options: [
        { label: 'Give the interview', hint: hintFor('looks', 45), run: (c) => { end(c); if (check(c, 'looks', 45)) { gain(c, { notoriety: 8, money: 2000, stats: { sanity: 2 } }); return { text: 'The article runs on the front page. Your mother buys twenty copies.' }; } gain(c, { notoriety: 4, stats: { sanity: -4 } }); return { text: 'You come across badly. The headline calls you "the hunter who looks like they need a nap". It follows you for years.' }; } },
        { label: 'Accept the challenge', hint: hintFor('strength', 55), run: (c) => { end(c); if (check(c, 'strength', 55)) { gain(c, { notoriety: 6, stats: { strength: 2 } }); return { text: 'You put the challenger on the ground in front of a crowd. They shake your hand afterwards and buy you a drink.' }; } gain(c, { stats: { health: -12 }, notoriety: 2 }); return { text: 'The challenger wins. Being famous does not make you better. You learn that quickly.' }; } },
        { label: 'Disappear for a while', run: (c) => { end(c); gain(c, { stats: { sanity: 6 } }); return { text: 'You go to the countryside and fish for a month. Nobody there has heard of you. It is wonderful.' }; } },
      ],
    } },
  },
];

const never = () => false;
registerArc(
  { id: 'bs.grudge', title: 'The One That Got Away', minAge: 0, maxAge: 200, weight: 0, when: never, start: () => null, chapters: grudge.map((x) => x.id), gap: [1, 2] },
  { id: 'bs.mercy', title: 'A Debt of Mercy', minAge: 0, maxAge: 200, weight: 0, when: never, start: () => null, chapters: mercy.map((x) => x.id), gap: [2, 5] },
  { id: 'bs.saved', title: 'The Ones You Saved', minAge: 0, maxAge: 200, weight: 0, when: never, start: () => null, chapters: saved.map((x) => x.id), gap: [2, 4] },
  { id: 'bs.scar', title: 'Scar Tissue', minAge: 0, maxAge: 200, weight: 0, when: never, start: () => null, chapters: scar.map((x) => x.id), gap: [3, 6] },
  { id: 'bs.fame', title: 'Famous', minAge: 0, maxAge: 200, weight: 0, when: never, start: () => null, chapters: fame.map((x) => x.id), gap: [1, 1] },
);
register(...grudge, ...mercy, ...saved, ...scar, ...fame);
