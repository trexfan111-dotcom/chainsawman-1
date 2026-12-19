/** Story arcs, part A: childhood friend, stray fiend, hunting partner, the debt. */
import { registerArc } from '../../core/arcs';
import { fightDetailed } from '../../core/combat';
import { devilFrom, pickFreeDevil } from '../../core/devils';
import { murder, sendToPrison } from '../../core/people';
import { arcEnd, arcGet, arcSet, check, gain, hintFor, register, setVar, type Ctx, type Scenario } from '../../core/story';
import { t } from '../../content/strings';
import { arcSurvive, bond, cap, companion, full, me, npc, patch, pic, their, them, they, W } from './helpers';

const fightRandomDevil = (c: Ctx, bonus: number, bias = 0.3) => {
  const [d, s] = pickFreeDevil(c.s, c.rng, bias);
  c.s = s;
  const devil = d ?? devilFrom('fear.hounds', 30);
  const before = c.s;
  const r = fightDetailed(c.s, devil, c.rng, 'hunt', bonus, false);
  const [after, rescued] = arcSurvive(before, r.state, c.rng);
  c.s = after;
  if (rescued) setVar(c, 'rescued', 1);
  return { won: r.won, devil: devil.id, name: t(devil.id) };
};

// =============================================================== 1. The childhood friend

const friend: Scenario[] = [
  {
    id: 'arc.friend.1', start: 'main', stages: { main: {
      title: (c) => `${W(c)}, the new kid`,
      text: (c) => `A new kid transfers into your class halfway through the year: ${full(c)}. ${cap(they(c))} sits alone at lunch with a rice ball and a comic book about devil hunters, reading the same page over and over.\n\nWhen you walk past, ${they(c)} looks up, hopeful and terrified at the same time.`,
      art: (c) => pic(c, 'school', 'shy'),
      options: [
        { label: 'Sit down and share your lunch', run: (c) => { bond(c, 20); arcSet(c, 'warm', 1); gain(c, { stats: { sanity: 3 } }); return { text: `You trade half your bento for half the rice ball. ${W(c)} talks about devil hunters for an hour without breathing. By the end of the week, you are inseparable.`, art: pic(c, 'school', 'happy', 'happy') }; } },
        { label: 'Ask about the comic', run: (c) => { bond(c, 14); arcSet(c, 'hunterDream', 1); return { text: `"I'm going to be a hunter," ${W(c)} says fiercely. "The best one. Nobody's ever going to die in front of me." You do not ask who died in front of ${them(c)}. Not yet.`, art: pic(c, 'school', 'smirk') }; } },
        { label: 'Walk past', run: (c) => { bond(c, -5); arcSet(c, 'cold', 1); return { text: `You keep walking. Later you see ${W(c)} eating alone on the roof. ${cap(they(c))} waves at you anyway.`, art: pic(c, 'rooftop', 'sad') }; } },
      ],
    } },
  },
  {
    id: 'arc.friend.2', start: 'main', stages: { main: {
      title: 'The summer festival',
      text: (c) => `Summer festival. ${W(c)} drags you between the stalls, sticky with candied apple, laughing at your terrible goldfish-catching. When the fireworks start, you both climb the shrine steps to watch.\n\n${cap(they(c))} goes quiet. "Hey," ${they(c)} says, not looking at you. "If a devil ever comes. Promise you won't leave me behind?"`,
      art: (c) => pic(c, 'festival', 'shy'),
      options: [
        { label: '"I promise. Never."', run: (c) => { bond(c, 15); arcSet(c, 'promise', 1); return { text: `You hook pinkies like little kids. The biggest firework of the night bursts overhead, gold and red. You will remember this promise for the rest of your life.`, art: pic(c, 'festival', 'happy', 'happy', ['hearts']) }; } },
        { label: 'Tell them how you really feel', hint: hintFor('looks', 45), show: (c) => c.s.age >= 13, run: (c) => { if (check(c, 'looks', 45)) { bond(c, 25); arcSet(c, 'romance', 1); return { title: 'Under the fireworks', text: `${W(c)} stares at you, face lit red and gold. Then ${they(c)} laughs, nervous and happy, and takes your hand. Neither of you watches the rest of the fireworks.`, art: pic(c, 'festival', 'love', 'love', ['hearts']) }; } bond(c, -5); return { text: `${W(c)} goes very still. "Oh," ${they(c)} says. "I... didn't think of you like that." The walk home is very quiet.`, art: pic(c, 'festival', 'sad', 'sad') }; } },
        { label: 'Laugh it off', run: (c) => { bond(c, -6); return { text: `"Devils don't come to festivals, idiot." ${W(c)} laughs too, but it sounds forced.`, art: pic(c, 'festival', 'sad') }; } },
      ],
    } },
  },
  {
    id: 'arc.friend.3', start: 'main', stages: { main: {
      title: 'The day it came',
      text: (c) => `It happens on an ordinary afternoon. The windows of the school implode. Something enormous is in the corridor, and the screaming starts.\n\nYou make it to the stairwell. Then you hear ${W(c)}'s voice, from the classroom behind you, calling your name.${arcGet(c, 'promise') ? '\n\nYou promised.' : ''}`,
      art: () => ({ bg: 'school', devil: 'fear.hounds', pose: 'attack', actors: [{ id: 'player', mood: 'scared' }], fx: ['blood'] }),
      options: [
        {
          label: (c) => `Go back for ${W(c)}`,
          hint: hintFor('strength', 45),
          run: (c) => {
            if (check(c, 'strength', 45)) { bond(c, 30); arcSet(c, 'saved', 1); gain(c, { stats: { resolve: 4, health: -6 } }); return { title: 'You go back', text: `You run back into the classroom. You do not remember the next minute clearly, only that you came out of it carrying ${W(c)}, and the thing in the corridor did not follow.`, art: pic(c, 'school', 'scared', 'angry', ['blood']) }; }
            bond(c, 15); arcSet(c, 'scar', 1); gain(c, { stats: { health: -14, resolve: 3 } });
            return { title: 'You go back', text: `You reach ${W(c)}. The devil reaches you both. Hunters arrive a minute too late to stop it from taking ${W(c)}'s arm. ${cap(they(c))} never blames you. ${cap(they(c))} never has to.`, art: pic(c, 'school', 'sad', 'scared', ['blood_heavy']) };
          },
        },
        { label: 'Keep running', run: (c) => { bond(c, -35); arcSet(c, 'resent', 1); gain(c, { stats: { sanity: -10 } }); return { title: 'You run', text: `You run. You do not stop until you are outside. ${W(c)} survives, barely. When you visit the hospital, ${they(c)} looks at the wall the whole time and does not say a word.`, art: pic(c, 'hospital', 'angry', 'sad') }; } },
        { label: 'Pull the fire alarm and call the Bureau', hint: hintFor('smarts', 40), run: (c) => { if (check(c, 'smarts', 40)) { bond(c, 10); arcSet(c, 'saved', 1); return { text: `The alarm and the sirens draw it away from the classrooms. Hunters pour in. ${W(c)} walks out on ${their(c)} own feet, shaking, alive.`, art: pic(c, 'school', 'scared') }; } bond(c, -10); arcSet(c, 'scar', 1); return { text: `The hunters arrive late. ${W(c)} survives with scars down ${their(c)} back.`, art: pic(c, 'hospital', 'sad') }; } },
      ],
    } },
  },
  {
    id: 'arc.friend.4', start: 'main', stages: { main: {
      title: (c) => `${W(c)}, years later`,
      text: (c) => {
        const base = `Years pass. You run into ${full(c)} at a crossing in the rain.`;
        if (arcGet(c, 'resent')) return `${base} ${cap(they(c))} is wearing a Bureau coat now, a hunter's badge on ${their(c)} chest. ${cap(they(c))} looks at you like a stranger. "You ran," ${they(c)} says. "I didn't."`;
        if (arcGet(c, 'scar')) return `${base} ${cap(their(c))} empty sleeve is pinned up neatly. ${cap(they(c))} grins anyway, and it is the same grin from the school lunch table. "Buy me a coffee," ${they(c)} says. "You owe me one."`;
        return `${base} ${cap(they(c))} recognises you instantly and throws ${their(c)} arms around you in the middle of the street. "I was hoping I'd find you," ${they(c)} says.`;
      },
      art: (c) => pic(c, 'street_rain', arcGet(c, 'resent') ? 'angry' : 'happy', undefined, ['rain']),
      options: [
        { label: 'Apologise for everything', hint: hintFor('resolve', 50), show: (c) => !!arcGet(c, 'resent'), run: (c) => { if (check(c, 'resolve', 50)) { bond(c, 40); arcSet(c, 'resent', 0); arcSet(c, 'forgiven', 1); return { text: `You say it all, standing in the rain. ${W(c)} listens without interrupting. At the end, ${they(c)} sighs. "Fine," ${they(c)} says. "Coffee. You're paying."`, art: pic(c, 'cafe', 'neutral', 'sad') }; } bond(c, -10); arcSet(c, 'rival', 1); patch(c, { role: 'rival' }); return { text: `"Save it," ${W(c)} says, and walks away.`, art: pic(c, 'street_rain', 'angry', 'sad', ['rain']) }; } },
        { label: 'Spend the whole night catching up', show: (c) => !arcGet(c, 'resent'), run: (c) => { bond(c, 20); gain(c, { stats: { sanity: 6 } }); return { text: `Coffee becomes dinner becomes a bar becomes sunrise on the river. You talk about everything: the attack, the years, the people you lost. It feels like coming home.`, art: pic(c, 'bar', 'happy', 'happy') }; } },
        { label: 'Tell them you have always loved them', hint: hintFor('looks', 40), show: (c) => !arcGet(c, 'resent') && !c.s.relationships.some((r) => (r.role === 'partner' || r.role === 'spouse') && r.alive && r.id !== c.vars.npc), run: (c) => { if (check(c, 'looks', 40 - (arcGet(c, 'romance') ? 20 : 0))) { patch(c, { role: 'partner' }); bond(c, 25); arcSet(c, 'romance', 1); return { title: 'Finally', text: `${W(c)} laughs and cries at the same time. "It took you this long?" ${they(c)} says, and kisses you in the rain.`, art: pic(c, 'street_rain', 'love', 'love', ['hearts', 'rain']) }; } return { text: `${W(c)} smiles sadly. "There's someone else," ${they(c)} says. "I'm sorry."`, art: pic(c, 'street_rain', 'sad', 'sad', ['rain']) }; } },
        { label: 'Make an excuse and leave', run: (c) => { bond(c, -10); return { text: `You mumble something about work. ${W(c)} watches you go.`, art: pic(c, 'street_rain', 'sad', undefined, ['rain']) }; } },
      ],
    } },
  },
  {
    id: 'arc.friend.5', start: 'main', stages: { main: {
      title: (c) => (arcGet(c, 'rival') ? 'The duel' : arcGet(c, 'romance') ? 'The question' : 'A favour'),
      text: (c) => {
        if (arcGet(c, 'rival')) return `${W(c)} finds you at the river at midnight, coat off, a training sword in each hand. "I've hated you for fifteen years," ${they(c)} says. "Let's finish it." ${cap(they(c))} tosses you one of the swords.`;
        if (arcGet(c, 'romance')) return `${W(c)} has been strange all week. Tonight, on the shrine steps where you watched the fireworks as kids, ${they(c)} kneels with a small box. "I promised myself I'd ask you here," ${they(c)} says.`;
        return `${W(c)} shows up at your door at 3 a.m., bleeding. "I made a contract," ${they(c)} says. "It's taking more than it said it would. I need help, and you're the only one I trust."`;
      },
      art: (c) => (arcGet(c, 'rival') ? pic(c, 'river', 'angry', 'angry') : arcGet(c, 'romance') ? pic(c, 'shrine', 'love', 'shy', ['hearts']) : pic(c, 'apartment', 'scared', undefined, ['blood'])),
      options: [
        { label: 'Fight the duel', show: (c) => !!arcGet(c, 'rival'), hint: hintFor('strength', 55), run: (c) => { arcEnd(c); if (check(c, 'strength', 55)) { bond(c, 60); patch(c, { role: 'friend' }); return { title: 'Even', text: `You fight until neither of you can stand. Lying on the riverbank, gasping, ${W(c)} starts laughing. "We're even," ${they(c)} says. It is the first kind thing ${they(c)} has said to you in fifteen years.`, art: pic(c, 'river', 'happy', 'happy') }; } gain(c, { stats: { health: -12 } }); return { title: 'Beaten', text: `${W(c)} beats you, thoroughly, and walks away without looking back. Somehow it feels like the end of something.`, art: pic(c, 'river', 'smirk', 'sad', ['blood']) }; } },
        { label: 'Say yes', show: (c) => !!arcGet(c, 'romance'), run: (c) => { arcEnd(c); patch(c, { role: 'spouse' }); bond(c, 30); gain(c, { stats: { sanity: 15 } }); return { title: 'Married', text: `You say yes. The wedding is held on those same shrine steps, with festival lanterns and too many guests. ${W(c)} cries through the whole ceremony. So do you.`, art: pic(c, 'shrine', 'love', 'love', ['hearts']) }; } },
        { label: 'Not yet', show: (c) => !!arcGet(c, 'romance'), run: (c) => { arcEnd(c); bond(c, -15); return { text: `${W(c)} nods, and closes the box very carefully. "I'll wait," ${they(c)} says. "I've waited this long."`, art: pic(c, 'shrine', 'sad', 'sad') }; } },
        {
          label: 'Help them break the contract',
          show: (c) => !arcGet(c, 'rival') && !arcGet(c, 'romance'),
          run: (c) => {
            arcEnd(c);
            const r = fightRandomDevil(c, 15, 0.4);
            if (r.won) { bond(c, 40); return { title: 'Free', text: `You hunt down the devil that holds ${W(c)}'s contract: ${r.name}. When it dies, the contract dies with it. ${W(c)} sleeps for two days straight, and wakes up whole.`, art: pic(c, 'alley', 'happy', 'angry', ['slash', 'blood']) }; }
            patch(c, { alive: false }); gain(c, { stats: { sanity: -18 } });
            return { title: 'Too late', text: `You fight ${r.name} and lose. By the time you crawl back to your apartment, ${W(c)} is gone. The contract took everything that was left.`, art: pic(c, 'apartment', 'dead', 'sad', ['blood_heavy']) };
          },
        },
        { label: 'Turn them away', show: (c) => !arcGet(c, 'rival') && !arcGet(c, 'romance'), run: (c) => { arcEnd(c); bond(c, -50); gain(c, { stats: { sanity: -6 } }); return { text: `You close the door. You hear ${W(c)} slide down against it, crying. In the morning, ${they(c)} is gone.`, art: pic(c, 'apartment', 'sad', 'sad') }; } },
      ],
    } },
  },
];

// =============================================================== 2. The stray fiend

const stray: Scenario[] = [
  {
    id: 'arc.stray.1', start: 'main', stages: { main: {
      title: 'Something in the alley',
      text: (c) => `Behind the convenience store, something is eating a rat. It looks like a teenager in a torn hoodie, except for the horns, and the way it holds the rat with both hands like a sandwich.\n\nIt freezes when it sees you. It is starving and filthy and absolutely terrified. "Don't call them," it says. "Please. I won't hurt anybody." It says its name is ${W(c)}.`,
      art: (c) => pic(c, 'alley', 'scared', undefined, ['blood']),
      options: [
        { label: 'Take them home', run: (c) => { bond(c, 25); arcSet(c, 'home', 1); return { text: `You give ${W(c)} your coat and a convenience store bento. ${cap(they(c))} eats the bento, the chopsticks, and part of the box. Then ${they(c)} falls asleep on your floor, curled up like a dog.`, art: pic(c, 'apartment', 'happy') }; } },
        { label: 'Leave food and walk away', run: (c) => { bond(c, 10); return { text: `You leave your dinner on the ground and walk away. When you look back, ${W(c)} is crying as ${they(c)} eats.`, art: pic(c, 'alley', 'sad') }; } },
        { label: 'Call the Bureau', run: (c) => { arcEnd(c); patch(c, { alive: false }); gain(c, { stats: { sanity: -6 }, notoriety: 2, money: 2000 }); return { title: 'Reported', text: `Hunters arrive in eleven minutes. You do not watch. The bounty for a fiend is two thousand.`, art: pic(c, 'alley', 'dead', 'sad', ['blood_heavy']) }; } },
      ],
    } },
  },
  {
    id: 'arc.stray.2', start: 'main', stages: { main: {
      title: (c) => `Teaching ${W(c)}`,
      text: (c) => `${W(c)} has been ${arcGet(c, 'home') ? 'living with you' : 'turning up at your door'} for a while now. ${cap(they(c))} does not understand money, or doors, or why people get upset when you eat their goldfish. But ${they(c)} is trying.\n\n"Teach me to be a person," ${they(c)} says one night. "Properly."`,
      art: (c) => pic(c, 'apartment', 'happy'),
      options: [
        { label: 'Teach them to read', run: (c) => { bond(c, 15); arcSet(c, 'gentle', 1); gain(c, { stats: { smarts: 2 } }); return { text: `You start with picture books. ${W(c)} cries at the end of every single one. Within a month ${they(c)} is reading the newspaper and asking terrible questions about it.`, art: pic(c, 'apartment', 'happy', 'happy') }; } },
        { label: 'Teach them to cook', run: (c) => { bond(c, 18); arcSet(c, 'gentle', 1); return { text: `The first omelette catches fire. The tenth is perfect. ${W(c)} serves it to you on a plate with a flourish and watches you eat every bite.`, art: pic(c, 'home', 'love', 'happy') }; } },
        { label: 'Teach them to fight', run: (c) => { bond(c, 12); arcSet(c, 'fighter', 1); gain(c, { stats: { strength: 2 } }); return { text: `${W(c)} learns frighteningly fast. You start winning fewer sparring matches. Then none.`, art: pic(c, 'rooftop', 'smirk', 'smirk') }; } },
      ],
    } },
  },
  {
    id: 'arc.stray.3', start: 'main', stages: { main: {
      title: 'Blood on the floor',
      text: (c) => `You come home to find ${W(c)} kneeling over a man in your hallway. The man had a knife. ${W(c)} has blood on ${their(c)} mouth.\n\n"He tried to break in," ${they(c)} whispers. "I didn't mean to. I just got so hungry."`,
      art: (c) => pic(c, 'apartment', 'scared', 'scared', ['blood_heavy']),
      options: [
        { label: 'Help them hide the body', hint: hintFor('smarts', 50), run: (c) => { bond(c, 30); arcSet(c, 'complicit', 1); if (check(c, 'smarts', 50)) return { text: `You work through the night. By morning there is nothing left to find. ${W(c)} will not stop shaking. Neither will you.`, art: pic(c, 'apartment', 'sad', 'sad') }; c.s = { ...c.s, flags: { ...c.s.flags, criminalRecord: true } }; return { text: `A neighbour saw something. The police ask questions you cannot quite answer. Your name goes in a file.`, art: pic(c, 'apartment', 'scared', 'scared', ['cuffs']) }; } },
        { label: 'Hold them and say it is not their fault', run: (c) => { bond(c, 25); arcSet(c, 'gentle', 1); gain(c, { stats: { sanity: -4 } }); return { text: `You hold ${W(c)} while ${they(c)} sobs. You call it in as a break-in gone wrong. Nobody asks what happened to the burglar's face.`, art: pic(c, 'apartment', 'sad', 'sad') }; } },
        { label: 'Tell them to leave and never come back', run: (c) => { arcEnd(c); bond(c, -40); return { text: `${W(c)} looks at you for a long moment. Then ${they(c)} goes out the window and is gone. You keep a bento in the fridge for weeks, just in case.`, art: pic(c, 'apartment', 'sad', 'sad') }; } },
      ],
    } },
  },
  {
    id: 'arc.stray.4', start: 'main', stages: { main: {
      title: 'They came for them',
      text: (c) => `At dawn, there is a knock. Three Bureau hunters in full gear. "We know you're harbouring a fiend," the lead says. "Hand it over and there won't be charges."\n\nBehind you, ${W(c)} is very quietly packing a bag, the way ${they(c)} has always known ${they(c)} would one day.`,
      art: (c) => pic(c, 'apartment', 'scared', 'angry'),
      options: [
        { label: 'Fight the hunters', hint: hintFor('strength', 65), run: (c) => { arcEnd(c); if (check(c, 'strength', 65 - (arcGet(c, 'fighter') ? 15 : 0))) { bond(c, 40); c.s = { ...c.s, flags: { ...c.s.flags, bureauBlacklist: true, criminalRecord: true }, career: c.s.career.track === 'hunter_public' ? { track: 'none', rank: 0, performance: 0, years: 0 } : c.s.career }; return { title: 'Outlaws', text: `${W(c)} fights beside you. The hunters retreat. You are both fugitives now, and ${W(c)} has never looked happier.`, art: pic(c, 'street_night', 'happy', 'angry', ['blood']) }; } patch(c, { alive: false }); c.s = sendToPrison(c.s, 2); return { title: 'Lost', text: `You lose. They take ${W(c)} away in chains. You get two years for obstruction. Nobody will tell you what happened to ${them(c)}.`, art: pic(c, 'prison', 'dead', 'sad', ['cuffs']) }; } },
        { label: 'Run away together', run: (c) => { arcEnd(c); bond(c, 35); gain(c, { money: -Math.round(c.s.money * 0.5), stats: { sanity: 5 } }); c.s = { ...c.s, career: { track: 'none', rank: 0, performance: 0, years: 0 } }; return { title: 'A new life', text: `You go out the back window with one bag between you. A month later you are living in a fishing town on the other side of the country, where nobody asks questions. ${W(c)} learns to catch fish. You learn to be happy.`, art: pic(c, 'beach', 'love', 'happy') }; } },
        { label: 'Hand them over', run: (c) => { arcEnd(c); patch(c, { alive: false }); gain(c, { stats: { sanity: -15 } }); return { title: 'Betrayal', text: `${W(c)} does not fight. ${cap(they(c))} just looks at you as the cuffs go on. "It's okay," ${they(c)} says. "You were good to me." That is the worst part.`, art: pic(c, 'apartment', 'sad', 'sad', ['cuffs']) }; } },
      ],
    } },
  },
];

// =============================================================== 3. The hunting partner

const partner: Scenario[] = [
  {
    id: 'arc.partner.1', start: 'main', stages: { main: {
      title: (c) => `Your new partner, ${W(c)}`,
      text: (c) => `The Bureau assigns you a partner: ${full(c)}. ${cap(they(c))} shows up late, eats your lunch, and on your first hunt walks straight into a nest of devils with a grin. You have to drag ${them(c)} out by the collar.\n\n"Relax," ${W(c)} says, wiping blood off ${their(c)} face. "I've got a contract. I don't die easy."`,
      art: (c) => pic(c, 'alley', 'smirk', undefined, ['blood']),
      options: [
        { label: 'Laugh with them', run: (c) => { bond(c, 15); return { text: `You laugh despite yourself. ${W(c)} buys you a drink that night to make up for the lunch. It becomes a tradition.`, art: pic(c, 'bar', 'happy', 'happy') }; } },
        { label: 'Ask what the contract costs', run: (c) => { bond(c, 5); arcSet(c, 'asked', 1); return { text: `${W(c)}'s grin flickers. "Nothing important," ${they(c)} says, and changes the subject.`, art: pic(c, 'bar', 'neutral') }; } },
        { label: 'Report them for recklessness', run: (c) => { bond(c, -20); return { text: `${W(c)} gets a written warning. ${cap(they(c))} pins it to your desk with a knife.`, art: pic(c, 'bureau', 'angry') }; } },
      ],
    } },
  },
  {
    id: 'arc.partner.2', start: 'main', stages: { main: {
      title: 'What the contract costs',
      text: (c) => `${W(c)} forgets your name in the middle of a stakeout. Just for a second. ${cap(they(c))} stares at you like a stranger, then shakes it off and laughs.\n\nBut it happens again a week later. And again. On a rooftop at dawn, ${they(c)} finally tells you: "The devil eats my memories. Every fight. I started with my childhood. I'm on my twenties now."`,
      art: (c) => pic(c, 'rooftop', 'sad'),
      options: [
        { label: 'Promise to remember for them', run: (c) => { bond(c, 25); arcSet(c, 'remember', 1); return { text: `You start writing it down: every joke, every hunt, every drink. A notebook of ${W(c)}. ${cap(they(c))} reads it some nights, smiling at stories ${they(c)} cannot remember living.`, art: pic(c, 'apartment', 'happy', 'sad') }; } },
        { label: 'Beg them to stop fighting', run: (c) => { bond(c, 10); arcSet(c, 'begged', 1); return { text: `"And do what?" ${W(c)} asks. "This is all I'm good at." ${cap(they(c))} keeps fighting.`, art: pic(c, 'rooftop', 'sad', 'sad') }; } },
        { label: 'Look for a way to break it', hint: hintFor('smarts', 55), run: (c) => { if (check(c, 'smarts', 55)) { arcSet(c, 'lead', 1); return { text: `You spend weeks in the archives. You find it: the name of the devil holding ${W(c)}'s contract, and where it nests. If it dies, the contract dies.`, art: pic(c, 'bureau', 'neutral') }; } return { text: `The archives are a maze of redactions. You find nothing.`, art: pic(c, 'bureau', 'sad') }; } },
      ],
    } },
  },
  {
    id: 'arc.partner.3', start: 'main', stages: { main: {
      title: (c) => `What is left of ${W(c)}`,
      text: (c) => `${W(c)} does not remember ${their(c)} parents any more. ${cap(they(c))} does not remember the first year you worked together.${arcGet(c, 'remember') ? ' But ' + they(c) + ' carries your notebook everywhere.' : ''}\n\nTonight, after a hunt, ${they(c)} grabs your wrist. ${cap(their(c))} voice is wrong, doubled, as if someone else is speaking through it. "Soon," says the other voice. "Soon this body is mine."`,
      art: (c) => pic(c, 'alley', 'scared', 'scared', ['blood']),
      options: [
        { label: 'Hunt the devil that holds the contract', show: (c) => !!arcGet(c, 'lead'), run: (c) => { const r = fightRandomDevil(c, 20, 0.6); if (r.won) { arcEnd(c); bond(c, 50); return { title: 'Free', text: `You track it down, ${r.name}, and kill it. ${W(c)} collapses. When ${they(c)} wakes, ${they(c)} still cannot remember most of ${their(c)} life. But ${they(c)} remembers you.`, art: pic(c, 'hospital', 'love', 'happy') }; } gain(c, { stats: { sanity: -6 } }); return { text: `${r.name} is too strong. You barely escape. ${W(c)}'s time is running out.`, art: pic(c, 'alley', 'scared', 'scared', ['blood_heavy']) }; } },
        { label: 'Stay with them every night', run: (c) => { bond(c, 20); arcSet(c, 'stayed', 1); return { text: `You sleep on ${W(c)}'s couch. Every night you tell ${them(c)} who ${they(c)} is, and who you are, until ${they(c)} falls asleep.`, art: pic(c, 'apartment', 'sad', 'sad') }; } },
        { label: 'Request a new partner', run: (c) => { arcEnd(c); bond(c, -40); return { text: `The Bureau reassigns you. You hear, months later, that ${W(c)} walked into a nest alone and did not walk out.`, art: pic(c, 'bureau', 'sad', 'sad') }; } },
      ],
    } },
  },
  {
    id: 'arc.partner.4', start: 'main', stages: { main: {
      title: 'Before it takes me',
      text: (c) => `${W(c)} calls you to the roof where you watched the sunrise together. ${cap(they(c))} is calm. ${cap(they(c))} has written a list of the things ${they(c)} still remembers on the back of ${their(c)} hand. It is very short. Your name is at the top.\n\n"It's going to take my body tomorrow," ${they(c)} says. "I don't want to become one of the things we hunt. Please. You do it."`,
      art: (c) => pic(c, 'rooftop', 'sad'),
      options: [
        { label: 'Do what they ask', run: (c) => { arcEnd(c); patch(c, { alive: false }); gain(c, { stats: { sanity: -20, resolve: 6 } }); return { title: 'Mercy', text: `You do it at sunrise, quickly, while ${they(c)} is still ${W(c)}. ${cap(they(c))} says thank you. You carry that notebook for the rest of your life.`, art: pic(c, 'rooftop', 'dead', 'sad', ['blood']) }; } },
        { label: 'Refuse and try to hold the devil back', hint: hintFor('resolve', 70), run: (c) => { arcEnd(c); if (check(c, 'resolve', 70 - (arcGet(c, 'stayed') ? 15 : 0))) { bond(c, 50); return { title: 'Held', text: `When the devil comes, you hold ${W(c)} and talk, all night, about everything you remember for ${them(c)}. Something in ${W(c)} holds on. The devil gives up the body at dawn and flees. ${W(c)} is still in there.`, art: pic(c, 'rooftop', 'love', 'sad') }; } patch(c, { role: 'rival', bond: -80 }); return { title: 'Taken', text: `At dawn, ${W(c)}'s eyes change. The thing wearing ${them(c)} smiles at you, and leaves. You will see that face again.`, art: pic(c, 'rooftop', 'smirk', 'scared') }; } },
        { label: 'Offer the devil a contract of your own instead', show: (c) => c.s.age >= 16, run: (c) => { arcEnd(c); bond(c, 60); gain(c, { lifespan: -8, stats: { sanity: -8 } }); return { title: 'A trade', text: `You call the devil out of ${W(c)} and offer it eight years of your life to let ${them(c)} go. It accepts. ${W(c)} wakes up and does not know what you did. You never tell ${them(c)}.`, art: pic(c, 'rooftop', 'happy', 'sad', ['sparks']) }; } },
      ],
    } },
  },
];

// =============================================================== 4. The debt

const debt: Scenario[] = [
  {
    id: 'arc.debt.1', start: 'main', stages: { main: {
      title: 'The collector',
      text: (c) => `A man in a white suit is waiting in your apartment when you get home. He has made himself tea. "${full(c)}," he introduces himself, bowing slightly. "I represent the Kurosawa family. Your parent borrowed money from us to pay for a devil hunter. The hunter failed. The debt did not."\n\nHe slides a paper across the table. The number has a lot of zeros.`,
      art: (c) => pic(c, 'apartment', 'smirk'),
      options: [
        { label: 'Pay what you can', show: (c) => c.s.money >= 3000, run: (c) => { gain(c, { money: -3000 }); arcSet(c, 'paying', 1); bond(c, 10); return { text: `${W(c)} counts the money twice. "A start," he says, and leaves your cup washed.`, art: pic(c, 'apartment', 'neutral') }; } },
        { label: 'Promise to pay later', run: (c) => { arcSet(c, 'promised', 1); return { text: `"Of course," ${W(c)} says pleasantly. "The family is patient. Up to a point."`, art: pic(c, 'apartment', 'smirk') }; } },
        { label: 'Throw him out', hint: hintFor('strength', 50), run: (c) => { arcSet(c, 'defiant', 1); bond(c, -30); if (check(c, 'strength', 50)) return { text: `You throw him out by his white collar. He straightens his suit on the landing and smiles. "Noted."`, art: pic(c, 'apartment', 'smirk', 'angry') }; gain(c, { stats: { health: -14 } }); return { text: `He moves faster than any man should. You wake up on the floor with two broken fingers and a note: Next time, the hand.`, art: pic(c, 'apartment', 'smirk', 'sad', ['blood']) }; } },
      ],
    } },
  },
  {
    id: 'arc.debt.2', start: 'main', stages: { main: {
      title: 'An errand',
      text: (c) => `${W(c)} offers a way to clear part of the debt. "A delivery," he says, handing you a cold steel case. "Across the city. Don't open it." Something inside the case is moving. Something inside the case is whispering your name.`,
      art: (c) => pic(c, 'street_night', 'smirk'),
      options: [
        { label: 'Deliver it, no questions', run: (c) => { gain(c, { money: 2000 }); arcSet(c, 'errands', 1); bond(c, 10); return { text: `You deliver it to a warehouse full of men with devil parts in jars. They pay you. You try not to think about what was in the case.`, art: pic(c, 'ruins', 'smirk', 'neutral') }; } },
        { label: 'Open it', run: (c) => { gain(c, { stats: { sanity: -6 } }); arcSet(c, 'knows', 1); return { text: `Inside: a devil's heart, beating, wrapped in prayer paper. The Kurosawa family is selling devil parts to contractors. You close the lid with shaking hands.`, art: { bg: 'street_night', actors: [{ id: 'player', mood: 'scared' }], fx: ['blood'] } }; } },
        { label: 'Hand it to the Bureau', run: (c) => { arcSet(c, 'snitch', 1); bond(c, -50); gain(c, { notoriety: 4 }); return { text: `The Bureau is very grateful. The Kurosawa family will find out. They always do.`, art: { bg: 'bureau', actors: [{ id: 'player', mood: 'scared' }] } }; } },
      ],
    } },
  },
  {
    id: 'arc.debt.3', start: 'main', stages: { main: {
      title: 'The final job',
      text: (c) => `${arcGet(c, 'snitch') ? 'Two men drag you into a car off the street.' : 'You are invited, politely, to dinner.'} The Kurosawa boss is an old woman with a cane and a devil's eye in her left socket. "One job," she says, "and the debt is gone. There is a contractor who has been stealing from us. You will kill them."\n\n${W(c)} pours your tea and does not look at you.`,
      art: (c) => pic(c, 'bar', 'neutral'),
      options: [
        {
          label: 'Do the job',
          run: (c) => {
            arcEnd(c);
            gain(c, { stats: { sanity: -15 } });
            c.s = { ...c.s, counters: { ...c.s.counters, murders: (c.s.counters.murders ?? 0) + 1 } };
            if (c.rng.chance(0.3)) c.s = sendToPrison(c.s, c.rng.int(6, 14));
            return { title: 'Debt paid', text: `You do it. The contractor begs. You do it anyway. The debt is torn up in front of you.${c.s.prisonUntil && c.s.prisonUntil > c.s.age ? ' A week later, the police come for you. The Kurosawa family does not lift a finger.' : ' Nobody ever finds out. Except you.'}`, art: { bg: 'alley', actors: [{ id: 'player', mood: 'sad' }], fx: c.s.prisonUntil && c.s.prisonUntil > c.s.age ? ['blood_heavy', 'cuffs'] : ['blood_heavy'] } };
          },
        },
        { label: 'Refuse and walk out', hint: hintFor('resolve', 60), run: (c) => { arcEnd(c); if (check(c, 'resolve', 60)) { return { title: 'Respect', text: `You stand up and refuse to her face. The old woman laughs until she coughs. "I like you," she says. "The debt stands. But you may leave."`, art: pic(c, 'bar', 'smirk', 'angry') }; } gain(c, { stats: { health: -25 } }); return { title: 'A lesson', text: `You make it to the door. ${W(c)} makes sure you do not make it any further for a while. You spend a month in hospital.`, art: pic(c, 'hospital', 'smirk', 'sad', ['blood_heavy']) }; } },
        { label: 'Bring the Bureau down on them', show: (c) => !!arcGet(c, 'knows') || !!arcGet(c, 'snitch'), run: (c) => { arcEnd(c); gain(c, { notoriety: 10, money: 15000 }); bond(c, -100); patch(c, { role: 'rival' }); return { title: 'The raid', text: `You wear a wire to dinner. The Bureau raids the restaurant before dessert. The old woman is dragged out in chains, laughing. ${W(c)} escapes, and he will never stop looking for you.`, art: pic(c, 'bar', 'angry', 'smirk', ['cuffs']) }; } },
      ],
    } },
  },
];

registerArc(
  { id: 'arc.friend', title: 'The Childhood Friend', minAge: 6, maxAge: 10, weight: 6, start: (s, rng) => companion(s, rng, 'friend', { ageOffset: 0, bond: 15, trait: rng.pick(['shy', 'cheerful', 'loyal', 'bold'] as const) }), chapters: friend.map((x) => x.id), gap: [3, 5] },
  { id: 'arc.stray', title: 'The Stray Fiend', minAge: 17, maxAge: 50, weight: 3, start: (s, rng) => companion(s, rng, 'friend', { ageOffset: rng.int(-6, -2), bond: 0, trait: rng.pick(['cheerful', 'violent', 'loyal', 'shy'] as const) }), chapters: stray.map((x) => x.id), gap: [1, 2] },
  { id: 'arc.partner', title: 'The Partner', minAge: 18, maxAge: 50, weight: 5, when: (s) => s.career.track === 'hunter_public' || s.career.track === 'hunter_private', start: (s, rng) => companion(s, rng, 'friend', { ageOffset: rng.int(-2, 4), bond: 15, trait: rng.pick(['reckless', 'cheerful', 'bold', 'loyal'] as const) }), chapters: partner.map((x) => x.id), gap: [1, 2] },
  { id: 'arc.debt', title: 'The Debt', minAge: 18, maxAge: 50, weight: 2.5, start: (s, rng) => companion(s, rng, 'friend', { gender: 'm', ageOffset: rng.int(8, 20), bond: -10, trait: 'cunning' }), chapters: debt.map((x) => x.id), gap: [1, 2] },
);

register(...friend, ...stray, ...partner, ...debt);
export { murder, npc, me };
