/**
 * Story arcs, part F: the secret base (childhood), the wedding, and the family business.
 */
import { registerArc } from '../../core/arcs';
import { fightDetailed } from '../../core/combat';
import { devilFrom, pickFreeDevil } from '../../core/devils';
import { partnerOf, sendToPrison } from '../../core/people';
import { arcEnd, arcGet, arcSet, check, gain, hintFor, register, setVar, type Ctx, type Scenario } from '../../core/story';
import type { Relationship } from '../../core/types';
import { t } from '../../content/strings';
import { arcSurvive, bond, cap, companion, full, patch, pic, their, them, they, W } from './helpers';

const love = (c: Ctx): Relationship | undefined => partnerOf(c.s);
const L = (c: Ctx) => love(c)?.given ?? 'your partner';
const withLove = (c: Ctx, bg: string, me: 'happy' | 'sad' | 'scared' | 'neutral' | 'angry', fx: string[] = []) => ({ bg, fx, actors: [{ id: 'player', mood: me }, ...(love(c) ? [{ id: love(c)!.id, mood: me }] : [])] });

// ============================================================ The Secret Base

const base: Scenario[] = [
  {
    id: 'arc.base.1', start: 'main', stages: { main: {
      title: 'The secret base',
      text: (c) => `${W(c)} from your class has found the perfect secret base: an abandoned bus in a field behind the rail yard, half sunk in long grass. ${cap(they(c))} swears you to secrecy with a pinky promise and a rice cracker. Inside, there are comic books, a torch, and a strange scratch on the ceiling, like a claw mark.`,
      art: (c) => pic(c, 'park', 'happy', 'happy'),
      options: [
        { label: 'Make it the best base ever', run: (c) => { bond(c, 20); arcSet(c, 'built', 1); gain(c, { stats: { sanity: 6 } }); return { text: 'You bring blankets, a radio, a flag made from a pillowcase. By the end of summer it is the best place in the world.' }; } },
        { label: 'Ask about the claw mark', run: (c) => { bond(c, 10); arcSet(c, 'noticed', 1); return { text: `"A bear," ${W(c)} says, confidently. There are no bears in the city. You both decide it was a bear.` }; } },
      ],
    } },
  },
  {
    id: 'arc.base.2', start: 'main', stages: { main: {
      title: 'Something else uses the base',
      text: (c) => `When you get to the bus after school, your stuff has been moved. The comics are stacked neatly. The blankets are warm. Something has been sleeping here. ${W(c)} grabs your sleeve. In the back of the bus, under the seats, something small and dark is breathing, and watching you.`,
      art: (c) => pic(c, 'park', 'scared', 'scared', ['claws']),
      options: [
        { label: 'Leave it some food', run: (c) => { arcSet(c, 'fed', 1); bond(c, 10); gain(c, { stats: { sanity: 2 } }); return { text: 'You leave half your lunch on the floor and back away. The next day the food is gone, and there is a shiny bottle cap on the seat, like a thank you.' }; } },
        { label: 'Run and tell an adult', run: (c) => { arcSet(c, 'told', 1); bond(c, -10); return { text: `The adults do not believe you. ${W(c)} is angry that you broke the promise. You were right, though. You know you were right.` }; } },
        { label: 'Poke it with a stick', hint: hintFor('strength', 30), run: (c) => { arcSet(c, 'poked', 1); if (check(c, 'strength', 30)) { return { text: 'It squeaks and bolts out of the window. It was tiny. You feel a bit bad.' }; } gain(c, { stats: { health: -5 } }); return { text: 'It bites your finger, hard, and is gone out of the window before you stop screaming.' }; } },
      ],
    } },
  },
  {
    id: 'arc.base.3', start: 'main', stages: { main: {
      title: 'The last day of summer',
      text: (c) => (arcGet(c, 'fed')
        ? `It is the last day of the holidays. The little devil in the bus has grown, the way they do, and it is waiting for you both. When a bigger devil comes hunting through the rail yard that evening, it stands in the door of the bus between you and the dark.`
        : `It is the last day of the holidays. You and ${W(c)} go to the bus one more time. That evening, something big comes hunting through the rail yard, and you are both inside, and it can smell you.`),
      art: (c) => pic(c, 'ruins', 'scared', 'scared', ['claws']),
      options: [
        { label: 'Stay quiet and hold on to each other', hint: hintFor('resolve', 35), run: (c) => { arcEnd(c); if (check(c, 'resolve', 35 - (arcGet(c, 'fed') ? 20 : 0))) { bond(c, 30); gain(c, { stats: { resolve: 4 } }); return { text: `${arcGet(c, 'fed') ? 'The little devil fights for you, all teeth and screaming, and the big one leaves. In the morning, the little one is gone too. You never see it again. ' : 'You hold your breath for an hour while it sniffs around the bus. Then it leaves. '}You and ${W(c)} walk home in the dark, holding hands, not saying anything. You stay friends for life.` }; } gain(c, { stats: { sanity: -8, health: -6 } }); bond(c, 20); return { text: `It finds you. You and ${W(c)} get out of the back window and run, and it chases you all the way to the lit streets before it gives up. You never go back.` }; } },
        { label: 'Lead it away from your friend', hint: hintFor('strength', 40), run: (c) => { arcEnd(c); if (check(c, 'strength', 40)) { bond(c, 40); gain(c, { stats: { resolve: 6 } }); return { text: `You run out shouting and it follows you, not ${W(c)}. You lose it in the rail yard. ${W(c)} tells the whole school you are the bravest person alive. It sticks.` }; } gain(c, { stats: { health: -14 } }); bond(c, 40); return { text: `It follows you, not ${W(c)}. It catches you at the fence. A Bureau patrol arrives just in time. ${W(c)} visits you in hospital every single day.` }; } },
      ],
    } },
  },
];

// ============================================================ The Wedding

const wedding: Scenario[] = [
  {
    id: 'arc.wed.1', start: 'main', stages: { main: {
      title: 'A ring',
      text: (c) => `You have been carrying the ring for three weeks. ${L(c)} has no idea. Tonight, at a quiet restaurant by the river, the moment is perfect. Then the sirens start: a devil alert, three streets away.`,
      art: (c) => withLove(c, 'river', 'scared'),
      options: [
        { label: 'Ask anyway, with the sirens going', run: (c) => { arcSet(c, 'asked', 1); c.s = { ...c.s, relationships: c.s.relationships.map((r) => (r.id === love(c)?.id ? { ...r, bond: Math.min(100, r.bond + 15) } : r)) }; gain(c, { stats: { sanity: 8 } }); return { text: `You get down on one knee while the whole restaurant is running for the door. ${L(c)} starts laughing and crying at the same time. "Yes! Yes, you idiot, now RUN!"`, art: withLove(c, 'river', 'happy', ['hearts']) }; } },
        { label: 'Get them to safety first', run: (c) => { arcSet(c, 'waited', 1); gain(c, { stats: { sanity: 2 } }); return { text: `You get ${L(c)} into the subway shelter. You ask there instead, on a crowded platform, under flickering lights. Forty strangers applaud.`, art: withLove(c, 'subway', 'happy', ['hearts']) }; } },
      ],
    } },
  },
  {
    id: 'arc.wed.2', start: 'main', stages: { main: {
      title: 'The families',
      text: (c) => `Planning a wedding means families. ${L(c)}'s mother has opinions about everything: the shrine, the kimono, the guest list, and you.`,
      art: (c) => withLove(c, 'home', 'neutral'),
      options: [
        { label: 'Win the mother over', hint: hintFor('looks', 50), run: (c) => { if (check(c, 'looks', 50)) { arcSet(c, 'blessed', 1); gain(c, { stats: { sanity: 5 } }); return { text: 'It takes three dinners and a lot of patience. On the third, she pours your tea before her own. You have been accepted.' }; } gain(c, { stats: { sanity: -5 } }); return { text: 'She does not like you. She will not like you. She will come to the wedding and say so to everyone.' }; } },
        { label: 'Let them argue it out', run: (c) => { gain(c, { stats: { sanity: -2 } }); return { text: 'You smile and nod for six months. In the end, the wedding is nothing like what either of you wanted, and somehow it is fine.' }; } },
        { label: 'Elope instead', run: (c) => { arcSet(c, 'eloped', 1); gain(c, { stats: { sanity: 6 } }); return { text: `You and ${L(c)} take a night train to the coast and get married at a tiny shrine with the priest's cat as a witness. Nobody back home talks to you for a month. It is perfect.` }; } },
      ],
    } },
  },
  {
    id: 'arc.wed.3', start: 'main', stages: { main: {
      title: 'The wedding day',
      text: (c) => (arcGet(c, 'eloped') ? `A year later, the families finally throw you a proper party. Everyone is there.` : `The shrine is full. ${L(c)} is beautiful. Everyone is there.`) + ` Halfway through the vows, the ground shakes, and every bird in the shrine trees takes off at once.`,
      art: (c) => withLove(c, 'shrine', 'scared'),
      options: [
        { label: 'Finish the vows. Fast.', hint: hintFor('resolve', 40), run: (c) => {
          arcEnd(c);
          if (love(c)) c.s = { ...c.s, relationships: c.s.relationships.map((r) => (r.id === love(c)!.id ? { ...r, role: 'spouse', bond: Math.min(100, r.bond + 20) } : r)) };
          if (check(c, 'resolve', 40)) { gain(c, { stats: { sanity: 14 } }); return { title: 'Married', text: `You say your vows in one breath. ${L(c)} says theirs in another. You are married. It was just a small quake, in the end. Everyone laughs about it at the party for hours.`, art: withLove(c, 'shrine', 'happy', ['hearts']) }; }
          gain(c, { stats: { sanity: 6, health: -6 } }); return { title: 'Married, eventually', text: `A lantern falls on the priest. You finish the vows in the car park, with the priest holding an ice pack. You are married. It is the funniest wedding anyone has ever been to.`, art: withLove(c, 'shrine', 'happy', ['hearts']) };
        } },
        { label: 'It is a devil. Deal with it.', run: (c) => {
          arcEnd(c);
          const [d, s] = pickFreeDevil(c.s, c.rng, 0.2);
          c.s = s;
          const devil = d ?? devilFrom('fear.crow', 20);
          const before = c.s;
          const r = fightDetailed(c.s, devil, c.rng, 'hunt', 10, false);
          const [after, rescued] = arcSurvive(before, r.state, c.rng);
          c.s = after;
          if (rescued) setVar(c, 'rescued', 1);
          if (love(c)) c.s = { ...c.s, relationships: c.s.relationships.map((x) => (x.id === love(c)!.id ? { ...x, role: 'spouse', bond: Math.min(100, x.bond + 25) } : x)) };
          gain(c, { notoriety: 4 });
          return { title: 'Married, in blood', text: r.won ? `You fight ${t(devil.id)} in your wedding clothes in front of two hundred guests and win. Then you walk back up to the altar, covered in black blood, and say your vows. Nobody who was there will ever forget it.` : `${t(devil.id)} wrecks the shrine before the Bureau drives it off. You get married a week later in a hospital room, in bandages. ${L(c)} says it is the best day of ${love(c)?.gender === 'm' ? 'his' : 'her'} life.`, art: withLove(c, 'shrine', 'happy', ['blood_heavy', 'hearts']) };
        } },
      ],
    } },
  },
];

// ============================================================ The Family Business

const yakuza: Scenario[] = [
  {
    id: 'arc.yak.1', start: 'main', stages: { main: {
      title: 'An offer from an old man',
      text: (c) => `An old man in a beautiful suit sits down across from you in a noodle shop and pays for your meal without asking. He has heard about you. His family has a contract with a devil that is getting hungry, and they need someone who is not afraid. His bodyguard, ${full(c)}, watches you without blinking.`,
      art: (c) => pic(c, 'ramen', 'neutral', 'neutral'),
      options: [
        { label: 'Hear him out', run: (c) => { arcSet(c, 'in', 1); bond(c, 10); gain(c, { money: 5000 }); return { text: 'He slides an envelope across the table: an advance. "Feed it," he says. "Or kill it. Either way, my family will remember you."' }; } },
        { label: 'Refuse politely', run: (c) => { arcSet(c, 'refused', 1); bond(c, -5); return { text: `He smiles. "A pity." On your way out, ${W(c)} holds the door for you, and whispers: "Good choice. Now be careful."` }; } },
      ],
    } },
  },
  {
    id: 'arc.yak.2', start: 'main', stages: { main: {
      title: (c) => (arcGet(c, 'in') ? 'The family devil' : 'A visit'),
      text: (c) => (arcGet(c, 'in')
        ? `In a basement under a pachinko parlour, the family devil is chained to a pillar, thin and furious. The old man wants it fed: a man who owes the family money is sitting in a chair, crying. ${W(c)} hands you the key to his handcuffs, or to the devil's chains, and lets you choose.`
        : `Men in suits visit your apartment to ask again, less politely. ${W(c)} is with them, looking unhappy about it.`),
      art: (c) => pic(c, 'prison', 'neutral', 'scared', ['cuffs']),
      options: [
        { label: 'Free the man', show: (c) => !!arcGet(c, 'in'), run: (c) => { arcSet(c, 'freed', 1); bond(c, 20); gain(c, { stats: { sanity: 4 } }); return { text: `You unlock the man's cuffs and get him out through the back. ${W(c)} watches you do it, and does not stop you. "I didn't see that," ${they(c)} says.` }; } },
        { label: 'Feed the devil', show: (c) => !!arcGet(c, 'in'), run: (c) => { arcSet(c, 'fed', 1); gain(c, { money: 20000, stats: { sanity: -18 } }); c.s = { ...c.s, counters: { ...c.s.counters, murders: (c.s.counters.murders ?? 0) + 1 } }; return { text: 'You do it. The old man pays you more money than you have ever seen. You do not sleep for a long time after that.' }; } },
        { label: 'Kill the devil instead', show: (c) => !!arcGet(c, 'in'), hint: hintFor('strength', 55), run: (c) => { if (check(c, 'strength', 55)) { arcSet(c, 'killed', 1); gain(c, { notoriety: 4, money: 8000 }); return { text: 'You break its neck while it is still chained. The old man stares at you for a long time. Then he laughs, and pays you anyway. "Bold," he says.' }; } gain(c, { stats: { health: -18 } }); return { text: 'The chains are weaker than they look. It nearly takes your arm before the family\'s men put it down.' }; } },
        { label: 'Talk your way out', show: (c) => !arcGet(c, 'in'), hint: hintFor('looks', 50), run: (c) => { if (check(c, 'looks', 50)) { bond(c, 15); return { text: `You talk, carefully and respectfully. They leave. ${W(c)} lingers at the door just long enough to nod.` }; } gain(c, { stats: { health: -12 } }); return { text: 'They leave you with two broken fingers and a message for next time.' }; } },
      ],
    } },
  },
  {
    id: 'arc.yak.3', start: 'main', stages: { main: {
      title: 'The raid',
      text: (c) => `The police raid the family\'s offices at dawn. ${arcGet(c, 'fed') ? 'Your name is in a ledger they find.' : 'Your name is mentioned, but only in passing.'} ${W(c)} calls you from a payphone. "They're going to take everyone down. I can get out of the country tonight. Come with me, or forget my name."`,
      art: (c) => pic(c, 'street_night', 'scared', 'scared', ['rain']),
      options: [
        { label: 'Go with them', run: (c) => { arcEnd(c); bond(c, 40); patch(c, { role: 'friend' }); gain(c, { stats: { sanity: -4 }, money: -2000 }); return { text: `You meet ${W(c)} at the harbour with one bag. You spend a year abroad, hiding, laughing, terrified. When you come back, the family is gone, and so is the ledger. ${W(c)} stays your friend for life.` }; } },
        { label: 'Turn yourself in and testify', run: (c) => { arcEnd(c); bond(c, -60); gain(c, { notoriety: 3 }); if (arcGet(c, 'fed')) { c.s = sendToPrison(c.s, 3); return { text: 'You testify against the whole family. It gets you three years instead of twenty. Nobody from that life ever speaks to you again.' }; } return { text: 'You testify. You are a witness, not a suspect. The old man is sentenced to life. He nods at you, once, from the dock.' }; } },
        { label: 'Forget their name', run: (c) => { arcEnd(c); bond(c, -20); return { text: `You hang up. You never hear from ${W(c)} again. Some nights you wonder.` }; } },
      ],
    } },
  },
];

registerArc(
  { id: 'arc.base', title: 'The Secret Base', minAge: 8, maxAge: 11, weight: 5, start: (s, rng) => companion(s, rng, 'friend', { ageOffset: 0, bond: 15, trait: rng.pick(['cheerful', 'reckless', 'shy', 'bold'] as const) }), chapters: base.map((x) => x.id), gap: [1, 1] },
  { id: 'arc.wed', title: 'The Wedding', minAge: 20, maxAge: 60, weight: 6, when: (s) => { const p = partnerOf(s); return !!p && p.role === 'partner' && p.bond >= 55; }, start: (s) => [s, {}], chapters: wedding.map((x) => x.id), gap: [1, 1] },
  { id: 'arc.yak', title: 'The Family Business', minAge: 18, maxAge: 55, weight: 2.5, when: (s) => s.money < 20000 || !!s.flags.criminalRecord || s.contracts.length > 0, start: (s, rng) => companion(s, rng, 'friend', { ageOffset: rng.int(-2, 10), bond: 0, trait: rng.pick(['cold', 'loyal', 'violent'] as const) }), chapters: yakuza.map((x) => x.id), gap: [1, 2] },
);
register(...base, ...wedding, ...yakuza);
export { their, them };
