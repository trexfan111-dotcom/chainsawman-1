/**
 * Story arcs, part E: life stages.
 *  - Parenthood: a child, from the news to their own grown-up life (5 chapters).
 *  - The Long Evening: old age, a reunion, a last journey (3 chapters).
 *  - Division Four: a Bureau career from raid to captaincy (4 chapters).
 *  - Second Life: waking up a fiend (3 chapters).
 *  - Half Devil: life as a hybrid (3 chapters).
 */
import { registerArc } from '../../core/arcs';
import { isHunter, TRACKS } from '../../core/careers';
import { CITIES, CITY_IDS, cityOf } from '../../core/cities';
import { fightDetailed } from '../../core/combat';
import { devilFrom, pickFreeDevil } from '../../core/devils';
import { makeNpc, npcAge, partnerOf } from '../../core/people';
import { arcEnd, arcGet, arcSet, check, gain, hintFor, register, setVar, type Ctx, type Scenario } from '../../core/story';
import type { Relationship } from '../../core/types';
import { t } from '../../content/strings';
import { arcSurvive, bond, cap, companion, full, npc, pic, their, them, they, W } from './helpers';

function fight(c: Ctx, bonus: number, bias = 0.3) {
  const [d, s] = pickFreeDevil(c.s, c.rng, bias);
  c.s = s;
  const devil = d ?? devilFrom('fear.rat', 20);
  const before = c.s;
  const r = fightDetailed(c.s, devil, c.rng, 'hunt', bonus, false);
  const [after, rescued] = arcSurvive(before, r.state, c.rng);
  c.s = after;
  if (rescued) setVar(c, 'rescued', 1);
  setVar(c, 'devil', devil.id);
  return { won: r.won, name: t(devil.id), id: devil.id };
}
const other = (c: Ctx): Relationship | undefined => partnerOf(c.s);
const kid = (c: Ctx) => npc(c);
const kidAge = (c: Ctx) => (kid(c) ? npcAge(c.s, kid(c)!) : 0);

// ============================================================ Parenthood

const parent: Scenario[] = [
  {
    id: 'arc.parent.1', start: 'main', stages: { main: {
      title: 'Two lines',
      text: (c) => `${other(c) ? `${other(c)!.given} is sitting on the edge of the bath, holding a test, not saying anything.` : 'The test has two lines.'} Then: "We're having a baby."\n\nOutside, a siren goes past. Somewhere in the city a devil is being hunted, and somewhere a child is being born into a world with devils in it. Soon, one of them will be yours.`,
      art: (c) => ({ bg: 'apartment', actors: [{ id: 'player', mood: 'scared' }, ...(other(c) ? [{ id: other(c)!.id, mood: 'happy' as const }] : [])] }),
      options: [
        { label: 'Cry, and laugh, and hold on', run: (c) => born(c, 'joy', 'You do not remember what you said. You remember holding on, and laughing, and the siren fading.') },
        { label: 'Be terrified, quietly', run: (c) => born(c, 'fear', 'You say all the right things. That night, you lie awake listening to the city and counting every way a child can die in it.') },
        { label: 'Start planning everything', hint: hintFor('smarts', 30), run: (c) => born(c, 'plan', 'By morning you have a spreadsheet: schools, savings, the safest districts, the Bureau\'s statistics on devil attacks by ward. It helps. A little.') },
      ],
    } },
  },
  {
    id: 'arc.parent.2', start: 'main', stages: { main: {
      title: (c) => `${W(c)}, age ${kidAge(c)}`,
      text: (c) => `${W(c)} comes home from school very quiet. At dinner, ${they(c)} finally says it: there was a devil drill today, and in the middle of it, something really did walk past the window. The teacher said it was a dog. ${cap(they(c))} knows it was not.\n\n"Are devils going to get me?" ${they(c)} asks.`,
      art: (c) => pic(c, 'home', 'scared', 'sad'),
      options: [
        { label: '"Not while I\'m alive."', run: (c) => { bond(c, 20); arcSet(c, 'promise', 1); gain(c, { stats: { resolve: 3 } }); return { text: `${W(c)} looks at you for a long time, deciding whether to believe you. Then ${they(c)} nods, and eats ${their(c)} dinner, and you know you have made a promise you will have to keep.`, art: pic(c, 'home', 'happy', 'neutral') }; } },
        { label: 'Teach them what to do if one comes', hint: hintFor('smarts', 35), run: (c) => { if (check(c, 'smarts', 35)) { bond(c, 15); arcSet(c, 'taught', 1); return { text: `You teach ${them(c)}: how to hide, when to run, who to call, how to make yourself small and quiet. ${W(c)} practises it like a game. You hope it stays a game.`, art: pic(c, 'home', 'smirk', 'neutral') }; } bond(c, 5); return { text: `You try to teach ${them(c)}, and scare ${them(c)} half to death instead. ${W(c)} sleeps in your bed for a month.`, art: pic(c, 'bedroom', 'scared', 'sad') }; } },
        { label: 'Tell them about the hunters who protect everyone', run: (c) => { bond(c, 10); arcSet(c, 'heroes', 1); return { text: `You tell ${them(c)} about devil hunters. ${W(c)}'s eyes go huge. From then on, every drawing ${they(c)} makes has a hunter in it, with a sword, and your face.`, art: pic(c, 'home', 'happy', 'happy') }; } },
      ],
    } },
  },
  {
    id: 'arc.parent.3', start: 'main', stages: { main: {
      title: (c) => `${W(c)} at ${kidAge(c)}`,
      text: (c) => `${W(c)} is a teenager now, and a stranger, and exactly like you. Tonight ${they(c)} drops a form on the kitchen table: the Bureau's junior hunter programme. A parent's signature is required.${arcGet(c, 'heroes') ? ' You remember the drawings.' : ''}`,
      art: (c) => pic(c, 'home', 'smirk', 'scared'),
      options: [
        { label: 'Sign it', run: (c) => { bond(c, 20); arcSet(c, 'hunter', 1); return { text: `You sign. Your hand shakes. ${W(c)} hugs you, which ${they(c)} has not done in two years, and runs to tell ${their(c)} friends.`, art: pic(c, 'home', 'happy', 'scared') }; } },
        { label: 'Refuse', run: (c) => { bond(c, -25); arcSet(c, 'refused', 1); return { text: `"No." ${W(c)} does not speak to you for a month. Then ${they(c)} forges your signature, and you find out, and you let it go, because you would have done the same.`, art: pic(c, 'home', 'angry', 'sad') }; } },
        { label: 'Train them yourself first', show: (c) => isHunter(c.s) || c.s.stats.strength > 60, hint: hintFor('strength', 45), run: (c) => { if (check(c, 'strength', 45)) { bond(c, 30); arcSet(c, 'hunter', 1); arcSet(c, 'trained', 1); return { text: `You train ${them(c)} every morning for a year before you sign. By the end, ${W(c)} can put you on the ground. You have never been so proud.`, art: pic(c, 'school', 'happy', 'happy') }; } bond(c, 10); arcSet(c, 'hunter', 1); return { text: `You train ${them(c)} hard, maybe too hard. ${W(c)} gets good, and gets angry, and signs up anyway.`, art: pic(c, 'school', 'angry', 'neutral') }; } },
      ],
    } },
  },
  {
    id: 'arc.parent.4', start: 'main', stages: { main: {
      title: 'The phone call',
      text: (c) => `The phone rings at 3 a.m. It is ${W(c)}. ${cap(they(c))} is whispering. "There's something in the building. I can't get out. I'm sorry. I'm sorry, I'm scared."${arcGet(c, 'taught') ? ` In the background, you can hear ${them(c)} doing exactly what you taught ${them(c)}: staying small, staying quiet.` : ''}`,
      art: (c) => pic(c, 'street_night', 'scared', 'scared', ['rain']),
      options: [
        { label: 'Go. Now.', run: (c) => {
          const r = fight(c, (arcGet(c, 'promise') ? 10 : 0) + (arcGet(c, 'trained') ? 8 : 0));
          if (r.won) { bond(c, 40); arcSet(c, 'saved', 1); gain(c, { notoriety: 5 }); return { text: `You do not remember the drive. You remember ${r.name}, and your hands, and then ${W(c)} in your arms, shaking, alive. "You came," ${they(c)} keeps saying. "You came." Of course you came.`, art: pic(c, 'ruins', 'scared', 'angry', ['blood_heavy'], r.id, 'dead') }; }
          bond(c, 30); gain(c, { stats: { sanity: -10 } }); return { text: `${r.name} is too much for you. You throw yourself between it and ${W(c)} anyway, and keep throwing yourself, until the Bureau arrives. You are both alive. You will not walk right for a year.`, art: pic(c, 'ruins', 'scared', 'sad', ['blood_heavy'], r.id, 'attack') };
        } },
        { label: 'Call the Bureau and talk them through it', hint: hintFor('resolve', 50), run: (c) => {
          if (check(c, 'resolve', 50)) { bond(c, 25); arcSet(c, 'saved', 1); return { text: `You keep your voice calm for forty minutes, telling ${them(c)} where to go, when to move, how to breathe, while hunters fight through the building. When ${W(c)} walks out, ${they(c)} is holding the phone to ${their(c)} ear, still listening to you.`, art: pic(c, 'street_night', 'sad', 'sad') }; }
          gain(c, { stats: { sanity: -12 } }); bond(c, 10); return { text: `The line goes dead. For an hour you do not know. Then a hunter calls back: ${W(c)} is hurt, badly, but alive. You sit on the kitchen floor and cannot stand up.`, art: pic(c, 'apartment', 'sad', 'sad') };
        } },
      ],
    } },
  },
  {
    id: 'arc.parent.5', start: 'main', stages: { main: {
      title: (c) => `${W(c)}, grown`,
      text: (c) => `${W(c)} is ${kidAge(c)} now. ${arcGet(c, 'hunter') ? `${cap(they(c))} wears a Bureau badge, and ${their(c)} juniors are a little afraid of ${them(c)}.` : `${cap(they(c))} has a job, an apartment, a life.`} ${arcGet(c, 'saved') ? `${cap(they(c))} still calls you every Sunday. Neither of you mentions that night.` : ''}\n\nToday ${they(c)} comes over with news. ${cap(they(c))} wants you to sit down first.`,
      art: (c) => pic(c, 'home', 'happy', 'happy'),
      options: [
        { label: 'Sit down', run: (c) => { arcEnd(c); bond(c, 15); gain(c, { stats: { sanity: 12, resolve: 2 } }); return { title: 'The next one', text: `"You're going to be a grandparent." You laugh until you cry. Outside, a siren goes past, and for the first time in years, you do not flinch.`, art: pic(c, 'home', 'happy', 'happy', ['hearts']) }; } },
        { label: '"Is it bad news?"', run: (c) => { arcEnd(c); bond(c, 10); gain(c, { stats: { sanity: 8 } }); return { title: 'Not bad news', text: `"No," ${W(c)} says, laughing. "I just wanted to say thank you. For everything. I don't think I ever said it." You hold on to ${them(c)} for a long time.`, art: pic(c, 'home', 'happy', 'happy') }; } },
      ],
    } },
  },
];

function born(c: Ctx, mood: string, text: string) {
  const [child, s] = makeNpc(c.s, c.rng, { role: 'child', ageOffset: -c.s.age, bond: 60, family: c.s.family });
  c.s = s;
  setVar(c, 'npc', child.id);
  c.s = { ...c.s, arcs: c.s.arcs.map((a) => (a.id === c.vars.arc ? { ...a, vars: { ...a.vars, npc: child.id, mood } } : a)) };
  gain(c, { stats: { sanity: 6 }, money: -1500 });
  return { text: `${text}\n\nMonths later, ${child.given} is born, red and furious and perfect. You hold ${child.gender === 'f' ? 'her' : 'him'} and the whole world goes quiet.`, art: { bg: 'hospital', actors: [{ id: 'player', mood: 'happy' as const }] } };
}

// ============================================================ The Long Evening

const evening: Scenario[] = [
  {
    id: 'arc.evening.1', start: 'main', stages: { main: {
      title: 'The long evening',
      text: () => 'You are old. You notice it one morning, putting on your shoes: how long it takes, how your hands look. The city is full of people who were not born when you were young. There is more of your life behind you than in front.\n\nWhat do you want to do with what is left?',
      art: () => ({ bg: 'apartment', actors: [{ id: 'player', mood: 'neutral' }] }),
      options: [
        { label: 'Write it all down', hint: hintFor('smarts', 35), run: (c) => { arcSet(c, 'memoir', 1); if (check(c, 'smarts', 35)) { gain(c, { stats: { sanity: 6 }, notoriety: 3, money: 2000 }); return { text: 'You write every morning for a year: the devils, the people, the prices you paid. A small publisher takes it. Young hunters write to you with questions you are happy to answer.' }; } gain(c, { stats: { sanity: 4 } }); return { text: 'You write a hundred pages and burn them. Writing it was the point.' }; } },
        { label: 'Start a garden', run: (c) => { arcSet(c, 'garden', 1); gain(c, { stats: { sanity: 8, health: 3 } }); return { text: 'You grow tomatoes, badly, then well. Neighbourhood children steal them. You let them.' }; } },
        { label: 'Teach what you know', show: (c) => c.s.devilsSlain > 0 || c.s.contracts.length > 0, run: (c) => { arcSet(c, 'teacher', 1); gain(c, { stats: { sanity: 6 }, notoriety: 2 }); return { text: 'You teach at the Bureau academy two days a week. The students think you are a dinosaur until you tell them about the worst night of your life. Then they are very quiet.' }; } },
      ],
    } },
  },
  {
    id: 'arc.evening.2', start: 'main', stages: { main: {
      title: 'A letter',
      text: (c) => {
        const old = c.s.relationships.filter((r) => r.alive && (r.role === 'friend' || r.role === 'rival' || r.role === 'ex')).sort((a, b) => Math.abs(b.bond) - Math.abs(a.bond))[0];
        return old ? `A letter arrives in handwriting you have not seen for years: ${old.family} ${old.given}. "I'm old too," it says. "I'd like to see you, before. Same place as always?"` : 'A letter arrives from a stranger: the child of someone you saved, decades ago. They would like to meet you, before it is too late to say thank you.';
      },
      art: () => ({ bg: 'cafe', actors: [{ id: 'player', mood: 'neutral' }] }),
      options: [
        { label: 'Go', run: (c) => { gain(c, { stats: { sanity: 10 } }); c.s = { ...c.s, relationships: c.s.relationships.map((r) => (r.alive && (r.role === 'friend' || r.role === 'rival' || r.role === 'ex') ? { ...r, bond: Math.min(100, Math.max(r.bond, 0) + 30) } : r)) }; return { text: 'You talk until the café closes, and then on a bench, until it is dark. Old arguments do not matter. Old jokes still work. You both cry at the same moment and laugh at each other for it.' }; } },
        { label: 'Write back instead', run: (c) => { gain(c, { stats: { sanity: 4 } }); return { text: 'You write a long letter, the best thing you have ever written. You never find out if they read it. You hope so.' }; } },
      ],
    } },
  },
  {
    id: 'arc.evening.3', start: 'main', stages: { main: {
      title: 'One more journey',
      text: (c) => {
        const notVisited = CITY_IDS.filter((id) => id !== cityOf(c.s) && c.s.counters[`visited:${id}`] === undefined);
        const target = notVisited.length ? CITIES[notVisited[0]] : CITIES.naha;
        setVar(c, 'dest', target.id);
        return `There is one place you always meant to go and never did: ${target.name}. ${target.blurb}\n\nYour knees are bad. The trains are long. It would be foolish, at your age.`;
      },
      art: (c) => ({ bg: CITIES[(c.vars.dest as keyof typeof CITIES) ?? 'naha']?.bg ?? 'beach', actors: [{ id: 'player', mood: 'happy' }] }),
      options: [
        { label: 'Go anyway', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: 14, health: -3 }, money: -1500 }); return { text: `You go. It is everything you imagined, and nothing like it. On the last evening you sit somewhere high and watch the lights come on, and think about everyone you have ever loved, one by one, and you are not afraid.` }; } },
        { label: 'Stay home, and be content', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: 6 } }); return { text: 'You look at photographs of it instead, with a cup of tea, and decide that wanting to go was its own kind of journey.' }; } },
      ],
    } },
  },
];

// ============================================================ Division Four

const division: Scenario[] = [
  {
    id: 'arc.div4.1', start: 'main', stages: { main: {
      title: 'Division Four',
      text: (c) => `You are transferred to Division Four, the Bureau's experimental unit: hunters with contracts, fiends, a hybrid nobody talks about, and a captain who never takes off her sunglasses. Your new partner is ${full(c)}. On your first day, ${they(c)} bets you lunch that you will be dead by Friday.`,
      art: (c) => pic(c, 'bureau', 'smirk', 'neutral'),
      options: [
        { label: 'Take the bet', run: (c) => { bond(c, 15); arcSet(c, 'bet', 1); return { text: `You take it. On Friday, you are alive, and ${W(c)} buys you the most expensive lunch on the menu without complaining. You think that means ${they(c)} likes you.` }; } },
        { label: 'Ask who lost the last bet', run: (c) => { bond(c, 5); gain(c, { stats: { sanity: -3 } }); return { text: `${W(c)} stops smiling. "Me," ${they(c)} says. "My last partner. Tuesday." ${cap(they(c))} does not bet with you again.` }; } },
      ],
    } },
  },
  {
    id: 'arc.div4.2', start: 'main', stages: { main: {
      title: 'The raid',
      text: (c) => `A devil-worshipping cell has been feeding people to something in a warehouse by the river. Division Four goes in at dawn. The captain gives one order: "Nobody dies who doesn't have to." ${W(c)} checks your gear twice.`,
      art: (c) => pic(c, 'ruins', 'scared', 'angry'),
      options: [
        { label: 'Go in first', run: (c) => { const r = fight(c, 8, 0.45); if (r.won) { bond(c, 20); gain(c, { notoriety: 6, money: 5000 }); arcSet(c, 'hero', 1); return { text: `You go through the door first and meet ${r.name} face to face, and you win. The captain takes off her sunglasses, just for a second, to look at you properly.`, art: pic(c, 'ruins', 'happy', 'smirk', ['blood_heavy'], r.id, 'dead') }; } bond(c, 25); return { text: `${r.name} nearly kills you. ${W(c)} drags you out by the vest and finishes it while you watch from the floor.`, art: pic(c, 'ruins', 'angry', 'sad', ['blood_heavy'], r.id, 'attack') }; } },
        { label: 'Get the hostages out', hint: hintFor('resolve', 45), run: (c) => { if (check(c, 'resolve', 45)) { gain(c, { notoriety: 4, stats: { sanity: 4 } }); arcSet(c, 'saved', 1); return { text: 'You find nine people in a cage in the basement and get every one of them out while the fight goes on upstairs. One of them is a child who will not let go of your hand.' }; } gain(c, { stats: { sanity: -8, health: -8 } }); return { text: 'You get to the basement too late for most of them. You get two out. You carry that for the rest of your life.' }; } },
      ],
    } },
  },
  {
    id: 'arc.div4.3', start: 'main', stages: { main: {
      title: 'A funeral',
      text: (c) => `${W(c)} does not come back from a solo job. The coffin is closed. The captain stands at the front in her sunglasses, and for the first time you see her hands shake.\n\nAfterwards, in the rain, she asks you to finish what ${W(c)} started: the devil that killed ${them(c)} is still out there.`,
      art: (c) => pic(c, 'graveyard', 'sad', 'sad', ['rain']),
      options: [
        { label: 'Hunt it down', run: (c) => { const r = fight(c, 12, 0.5); arcSet(c, 'avenged', r.won ? 1 : 0); if (r.won) { gain(c, { notoriety: 8, stats: { resolve: 4 } }); return { text: `You find ${r.name} three weeks later and you do not stop until it is dead. You put ${W(c)}'s badge on the grave the next morning.`, art: pic(c, 'graveyard', 'sad', 'angry', ['blood_heavy'], r.id, 'dead') }; } gain(c, { stats: { sanity: -8 } }); return { text: `${r.name} gets away from you, and leaves you in the gutter. Some debts do not get paid.`, art: pic(c, 'street_rain', 'sad', 'sad', ['blood']) }; } },
        { label: 'Grieve first', run: (c) => { gain(c, { stats: { sanity: 6 } }); return { text: 'You take a week off. You sit in the apartment and look at the lunch receipt you kept from the first Friday. Then you go back to work.' }; } },
      ],
    } },
  },
  {
    id: 'arc.div4.4', start: 'main', stages: { main: {
      title: 'The sunglasses',
      text: () => 'The captain retires. On her last day she calls you into her office, takes off her sunglasses, and hands them to you. "Division Four needs someone stupid enough to care," she says. "That\'s you."',
      art: () => ({ bg: 'bureau', actors: [{ id: 'player', mood: 'scared' }] }),
      options: [
        { label: 'Take the sunglasses', run: (c) => { arcEnd(c); gain(c, { notoriety: 10, money: 8000, stats: { resolve: 4, sanity: -3 } }); c.s = { ...c.s, career: { ...c.s.career, rank: Math.min(c.s.career.rank + 1, (TRACKS[c.s.career.track as keyof typeof TRACKS]?.ranks.length ?? 1) - 1), performance: Math.min(100, c.s.career.performance + 25) } }; return { text: 'You put them on. Everything is darker, and somehow clearer. The next morning, a rookie bets you lunch she will be alive by Friday. You take the bet.' }; } },
        { label: 'Refuse. You have done enough.', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: 8 } }); return { text: 'She nods, puts the sunglasses back on, and says she understands. You think she is relieved for you.' }; } },
      ],
    } },
  },
];

// ============================================================ Second Life (fiend)

const fiend: Scenario[] = [
  {
    id: 'arc.fiend.1', start: 'main', stages: { main: {
      title: 'Wearing yourself',
      text: () => 'You remember being alive. You remember dying. You remember everything in between, but it is like remembering a film about someone else. The body fits wrong. The mirror shows your face with something behind the eyes.\n\nYou are hungry for blood. You are not sure if you are still you.',
      art: () => ({ bg: 'bedroom', actors: [{ id: 'player', mood: 'scared' }], fx: ['blood'] }),
      options: [
        { label: 'Hold on to every memory', hint: hintFor('resolve', 45), run: (c) => { if (check(c, 'resolve', 45)) { arcSet(c, 'held', 1); gain(c, { stats: { sanity: 6 } }); return { text: 'You sit and say every name you remember out loud, one by one, until they feel like yours again. Most of them do.' }; } gain(c, { stats: { sanity: -8 } }); return { text: 'You try. Some names slip away while you hold them. You let them go and try not to cry, because you are not sure you still can.' }; } },
        { label: 'Embrace what you are now', run: (c) => { arcSet(c, 'embraced', 1); gain(c, { stats: { strength: 4, sanity: -3 } }); return { text: 'You stop pretending. You are something new, wearing someone old. It feels like taking off shoes that were too small.' }; } },
      ],
    } },
  },
  {
    id: 'arc.fiend.2', start: 'main', stages: { main: {
      title: 'The Bureau knows',
      text: () => 'Two hunters are waiting outside your apartment. Fiends are dangerous, they explain politely. You have two choices: wear a collar and work for the Bureau, or be put down. There is a third option they do not mention: run.',
      art: () => ({ bg: 'bureau', actors: [{ id: 'player', mood: 'scared' }], fx: ['cuffs'] }),
      options: [
        { label: 'Wear the collar', run: (c) => { arcSet(c, 'collar', 1); c.s = { ...c.s, career: { track: 'hunter_public', rank: 0, performance: 30, years: 0 } }; gain(c, { stats: { sanity: -4 } }); return { text: 'The collar is cold and heavy. Your new handler is kind, in a tired way. You are a Bureau fiend now. Somebody\'s weapon.' }; } },
        { label: 'Run', hint: hintFor('strength', 55), run: (c) => { if (check(c, 'strength', 55)) { arcSet(c, 'ran', 1); gain(c, { stats: { resolve: 3 } }); return { text: 'You go through the window and you are faster than they are. Much faster. You sleep in a different place every night for a year.' }; } gain(c, { stats: { health: -20 } }); arcSet(c, 'collar', 1); return { text: 'You get two streets before they bring you down. You wake up wearing the collar anyway.' }; } },
      ],
    } },
  },
  {
    id: 'arc.fiend.3', start: 'main', stages: { main: {
      title: 'Others like you',
      text: () => 'Under the city, in a disused subway station, there is a place where fiends gather: a bar with no alcohol, a noticeboard of missing people, a fiend who used to be a priest and still hears confessions. They have been watching you. They would like you to stay.',
      art: () => ({ bg: 'subway', actors: [{ id: 'player', mood: 'neutral' }] }),
      options: [
        { label: 'Stay', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: 12 } }); return { text: 'You stay. For the first time since you died, nobody looks at you like a weapon or a corpse. The priest asks what your name was. You tell him. "Is," he corrects you, gently.' }; } },
        { label: 'Confess', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: 8, resolve: 2 } }); return { text: 'You tell the fiend priest everything: the life, the death, the hunger. He listens to all of it. "You are still someone," he says. You believe him.' }; } },
        { label: 'Leave them alone', run: (c) => { arcEnd(c); return { text: 'You walk out. You are not ready to be what they are. Maybe you never will be.' }; } },
      ],
    } },
  },
];

// ============================================================ Half Devil (hybrid)

const hybrid: Scenario[] = [
  {
    id: 'arc.hybrid.1', start: 'main', stages: { main: {
      title: 'The first transformation',
      text: () => 'It happens in a convenience store, over a dropped bottle of water. Something tears out of you, metal and teeth, and the shop is a ruin, and you are standing in the middle of it with your own heart hammering inside a body that is half devil.\n\nThe shop assistant is hiding behind the counter. She is filming you.',
      art: () => ({ bg: 'convenience', actors: [{ id: 'player', mood: 'scared' }], fx: ['sparks', 'blood'] }),
      options: [
        { label: 'Calm down and change back', hint: hintFor('resolve', 50), run: (c) => { if (check(c, 'resolve', 50)) { arcSet(c, 'control', 1); gain(c, { stats: { resolve: 3 } }); return { text: 'You breathe. You think of something ordinary: rice, rain, your mother\'s voice. The metal slides back inside you. You pay for the water, and the damage, and leave.' }; } gain(c, { stats: { sanity: -8 }, money: -3000 }); return { text: 'It takes an hour to change back. The video is everywhere by morning.' }; } },
        { label: 'Ask her to delete the video', hint: hintFor('looks', 45), run: (c) => { if (check(c, 'looks', 45)) { gain(c, { stats: { sanity: 3 } }); return { text: 'She looks at you, and at your face, and deletes it. "You looked scared," she says. "Not scary."' }; } gain(c, { notoriety: 4, stats: { sanity: -4 } }); return { text: 'She runs. The video has three million views by morning.' }; } },
      ],
    } },
  },
  {
    id: 'arc.hybrid.2', start: 'main', stages: { main: {
      title: 'Everyone wants you',
      text: () => 'Hybrids are rare. The Bureau wants you. A foreign government wants you more, and has sent someone polite with a briefcase. A cult wants to worship you. Something in Hell, you suspect, wants you back.',
      art: () => ({ bg: 'bar', actors: [{ id: 'player', mood: 'scared' }] }),
      options: [
        { label: 'Join the Bureau', run: (c) => { arcSet(c, 'bureau', 1); c.s = { ...c.s, career: c.s.career.track.startsWith('hunter') ? c.s.career : { track: 'hunter_public', rank: 0, performance: 40, years: 0 } }; return { text: 'The Bureau gives you a badge, a handler and a body bag with your size on it, "just in case". You start hunting.' }; } },
        { label: 'Take the briefcase', run: (c) => { arcSet(c, 'foreign', 1); gain(c, { money: 40000, stats: { sanity: -8 } }); return { text: 'The briefcase is full of money. In return, you do one job a year for people you never meet. You try not to think about what the jobs are for.' }; } },
        { label: 'Refuse them all', hint: hintFor('resolve', 55), run: (c) => { if (check(c, 'resolve', 55)) { arcSet(c, 'free', 1); gain(c, { stats: { resolve: 5 } }); return { text: 'You refuse everyone, loudly, publicly, and make it very clear what happens to the next person who asks. People stop asking.' }; } gain(c, { stats: { health: -15 } }); return { text: 'You refuse. The polite man with the briefcase sends less polite people. You win, but it costs you.' }; } },
      ],
    } },
  },
  {
    id: 'arc.hybrid.3', start: 'main', stages: { main: {
      title: 'The heart inside',
      text: () => 'One night the devil heart inside you speaks for the first time. It does not want anything. It just wants to tell you that it is tired too, that it is glad it is you it ended up in, and that when you die, it will die with you, and it is not afraid.',
      art: () => ({ bg: 'rooftop', actors: [{ id: 'player', mood: 'neutral' }] }),
      options: [
        { label: 'Thank it', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: 12 } }); return { text: 'You thank it. It goes quiet. From then on you never feel quite alone, and that is a kind of peace.' }; } },
        { label: 'Ask what it was before', run: (c) => { arcEnd(c); gain(c, { stats: { smarts: 3, sanity: 4 } }); return { text: 'It tells you about Hell: the red sky, the old devils, the fear that made it. It talks all night. In the morning you know more about devils than any hunter alive.' }; } },
      ],
    } },
  },
];

registerArc(
  { id: 'arc.parent', title: 'Parenthood', minAge: 22, maxAge: 44, weight: 5, when: (s) => !!partnerOf(s) && !s.relationships.some((r) => r.role === 'child'), start: (s) => [s, {}], chapters: parent.map((x) => x.id), gap: [6, 7] },
  { id: 'arc.evening', title: 'The Long Evening', minAge: 62, maxAge: 85, weight: 6, start: (s) => [s, {}], chapters: evening.map((x) => x.id), gap: [2, 4] },
  { id: 'arc.div4', title: 'Division Four', minAge: 19, maxAge: 50, weight: 4, when: (s) => s.career.track === 'hunter_public', start: (s, rng) => companion(s, rng, 'friend', { ageOffset: rng.int(-2, 6), bond: 5, trait: rng.pick(['cheerful', 'reckless', 'cold', 'loyal'] as const) }), chapters: division.map((x) => x.id), gap: [1, 2] },
  { id: 'arc.fiend', title: 'Second Life', minAge: 12, maxAge: 120, weight: 20, priority: false, when: (s) => s.species === 'fiend', start: (s) => [s, {}], chapters: fiend.map((x) => x.id), gap: [1, 2] },
  { id: 'arc.hybrid', title: 'Half Devil', minAge: 12, maxAge: 120, weight: 20, when: (s) => s.species === 'hybrid', start: (s) => [s, {}], chapters: hybrid.map((x) => x.id), gap: [1, 2] },
);
register(...parent, ...evening, ...division, ...fiend, ...hybrid);
export { cap, W };
