/**
 * Story arcs, part D: the rival contractor, calamity season, and the Bureau academy.
 */
import { registerArc } from '../../core/arcs';
import { homeOf, kitOf, TIER_NAME } from '../../core/bestiary';
import { isHunter } from '../../core/careers';
import { CITIES, cityOf } from '../../core/cities';
import { fightDetailed } from '../../core/combat';
import { CONCEPTS, devilFrom, ensureDevil, setDevil } from '../../core/devils';
import { arcEnd, arcGet, arcSet, check, gain, hintFor, register, setVar, type Ctx, type Scenario } from '../../core/story';
import type { CityId } from '../../core/bestiary';
import { t } from '../../content/strings';
import { arcSurvive, bond, cap, companion, full, npc, patch, pic, their, them, they, W } from './helpers';

const dv = (c: Ctx) => String(c.vars.devil);
const dname = (c: Ctx) => t(dv(c));
const atk = (c: Ctx) => kitOf(dv(c))?.attack[0] ?? 'its power';
const freeOf = (c: Ctx) => (c.s.devils[dv(c)]?.status ?? 'free');

function fightIt(c: Ctx, fear: number, bonus: number): boolean {
  const before = c.s;
  const d = { ...devilFrom(dv(c), fear), id: `${dv(c)}#arc` };
  const r = fightDetailed(c.s, d, c.rng, 'hunt', bonus, false);
  const [after, rescued] = arcSurvive(before, r.state, c.rng);
  c.s = after;
  if (rescued) setVar(c, 'rescued', 1);
  return r.won;
}

// ============================================================ The Other Contractor

const rival: Scenario[] = [
  {
    id: 'arc.rival.1', start: 'main', stages: { main: {
      title: 'Someone else like you',
      text: (c) => `At a crime scene, a stranger is already there when you arrive: ${full(c)}, a private hunter with a reputation and a contract of ${their(c)} own. ${cap(they(c))} carries ${dname(c)}, and you feel it notice yours.\n\n"So you're the one everyone talks about," ${they(c)} says. "Funny. I thought you'd be taller."`,
      art: (c) => pic(c, 'street_rain', 'smirk', 'neutral', [], dv(c), 'hidden'),
      options: [
        { label: 'Offer to work the case together', run: (c) => { bond(c, 15); arcSet(c, 'allied', 1); return { text: `You solve it together in a night. ${W(c)} is very good. Too good. At the end, ${they(c)} shakes your hand and holds on a moment too long, measuring.`, art: pic(c, 'street_night', 'smirk', 'happy') }; } },
        { label: 'Tell them to get off your case', hint: hintFor('resolve', 45), run: (c) => { bond(c, -20); if (check(c, 'resolve', 45)) { gain(c, { notoriety: 2 }); return { text: `${W(c)} laughs and steps back. "Fine. Yours." ${cap(they(c))} is smiling as ${they(c)} walks off. That smile bothers you for days.`, art: pic(c, 'street_rain', 'smirk', 'angry') }; } gain(c, { stats: { sanity: -4 } }); return { text: `${W(c)} does not move. ${cap(dname(c))} stirs behind ${them(c)}. You end up leaving instead.`, art: pic(c, 'street_rain', 'smirk', 'sad', [], dv(c), 'idle') }; } },
        { label: 'Watch them work', hint: hintFor('smarts', 40), run: (c) => { if (check(c, 'smarts', 40)) { arcSet(c, 'studied', 1); return { text: `You watch how ${W(c)} uses ${dname(c)}: ${atk(c)}, fast, always the same opening. You file it away.`, art: pic(c, 'street_rain', 'neutral', 'smirk', [], dv(c), 'attack') }; } return { text: 'You watch, and learn nothing, except that you do not want to fight them.', art: pic(c, 'street_rain', 'neutral', 'scared') }; } },
      ],
    } },
  },
  {
    id: 'arc.rival.2', start: 'main', stages: { main: {
      title: 'Bounties go missing',
      text: (c) => `Bounties you were tracking keep getting taken the night before you reach them. Every time, there are marks at the scene that you recognise: ${atk(c)}. ${W(c)} is clearing your board, one devil at a time, and leaving you a little note on each corpse: "Too slow."`,
      art: (c) => pic(c, 'bureau', 'smirk', 'angry'),
      options: [
        { label: 'Beat them to the next one', hint: hintFor('strength', 50), run: (c) => { if (check(c, 'strength', 50)) { gain(c, { money: 3000, notoriety: 4 }); arcSet(c, 'beat', 1); bond(c, 10); return { text: `You get there first. When ${W(c)} arrives, you are sitting on the corpse, eating a sandwich. ${cap(they(c))} laughs, genuinely, for the first time.`, art: pic(c, 'ruins', 'happy', 'smirk', ['blood']) }; } gain(c, { stats: { health: -10 } }); return { text: `You get there first. So does the devil, and it is stronger than the file said. ${W(c)} saves you. ${cap(they(c))} does not let you forget it.`, art: pic(c, 'ruins', 'smirk', 'sad', ['blood']) }; } },
        { label: 'Report them to the Bureau', run: (c) => { bond(c, -30); arcSet(c, 'reported', 1); return { text: `The Bureau fines ${W(c)}. ${cap(they(c))} pays it in cash, in front of you, and does not say a word. That is worse than shouting.`, art: pic(c, 'bureau', 'angry', 'neutral') }; } },
        { label: 'Ask them why', hint: hintFor('looks', 45), run: (c) => { if (check(c, 'looks', 45)) { bond(c, 25); arcSet(c, 'why', 1); return { text: `${W(c)} is quiet for a long time. "${cap(dname(c))} is hungry," ${they(c)} says finally. "It wants yours. It wants to eat your devil. I've been keeping it busy."`, art: pic(c, 'rooftop', 'sad', 'scared') }; } return { text: `"Why not?" ${W(c)} says, and walks away.`, art: pic(c, 'rooftop', 'smirk', 'neutral') }; } },
      ],
    } },
  },
  {
    id: 'arc.rival.3', start: 'main', stages: { main: {
      title: (c) => `${cap(dname(c))} comes for you`,
      text: (c) => `It happens on a bridge at night. ${W(c)} is there, white-faced, fighting ${their(c)} own contract and losing. "I can't hold it!" ${they(c)} screams. Behind ${them(c)}, ${dname(c)} tears free and comes straight for you, hungry for what you carry.`,
      art: (c) => pic(c, 'river', 'scared', 'scared', ['sparks'], dv(c), 'attack'),
      options: [
        { label: (c) => `Fight ${dname(c)}`, run: (c) => {
          arcEnd(c);
          const won = fightIt(c, (c.s.devils[dv(c)]?.fear ?? 40) + 5, (arcGet(c, 'studied') ? 15 : 0) + (arcGet(c, 'why') ? 8 : 0));
          if (won) {
            c.s = setDevil(c.s, dv(c), { status: 'free' });
            bond(c, 40); gain(c, { notoriety: 8, stats: { resolve: 4 } });
            return { title: 'Free', text: `You drive it back, and back, until the contract between ${W(c)} and ${dname(c)} snaps like a rope. ${W(c)} collapses, crying with relief. The devil is free now. It looks at you with new interest, and slinks away into the city.`, art: pic(c, 'river', 'happy', 'happy', ['blood_heavy'], dv(c), 'hurt') };
          }
          return { title: 'Too strong', text: `It throws you off the bridge. ${W(c)} drags you out of the river and holds you until the ambulance comes, saying "sorry, sorry, sorry".`, art: pic(c, 'river', 'sad', 'sad', ['blood_heavy']) };
        } },
        { label: (c) => `Help ${W(c)} take back control`, hint: hintFor('resolve', 55), run: (c) => {
          arcEnd(c);
          if (check(c, 'resolve', 55 - (arcGet(c, 'allied') ? 10 : 0))) { bond(c, 50); gain(c, { stats: { resolve: 5, sanity: 3 } }); patch(c, { role: 'friend' }); return { title: 'Together', text: `You put your hand on ${W(c)}'s shoulder and lend ${them(c)} everything you have. ${cap(dname(c))} howls and goes back into ${them(c)}, leashed again. ${W(c)} shakes for an hour. After that, ${they(c)} is your friend, whether you like it or not.`, art: pic(c, 'river', 'happy', 'happy') }; }
          gain(c, { stats: { health: -20, sanity: -8 } }); return { title: 'Not enough', text: `It is not enough. ${cap(dname(c))} goes through you to get back into ${W(c)}. You both wake up on the bridge at dawn, alive, barely.`, art: pic(c, 'river', 'sad', 'sad', ['blood']) };
        } },
        { label: 'Run', run: (c) => { arcEnd(c); bond(c, -40); gain(c, { stats: { sanity: -10 } }); return { title: 'Gone', text: `You run. Behind you, you hear ${W(c)} scream. The next day, ${they(c)} is missing. ${cap(dname(c))} is free, somewhere in the city, and it knows your scent.`, art: pic(c, 'river', 'scared', 'scared') }; } },
      ],
    } },
  },
];

// ============================================================ Calamity Season

const calamity: Scenario[] = [
  {
    id: 'arc.calamity.1', start: 'main', stages: { main: {
      title: 'The warnings',
      text: (c) => `The Bureau issues a calamity warning for ${CITIES[cityOf(c.s)].name}: ${dname(c)}, a ${TIER_NAME[kitOf(dv(c))?.tier ?? 4].toLowerCase()}-class devil, is waking up. Sirens are tested every evening. Supermarkets sell out of water. Families are leaving on every train.\n\nYour own family wants you to come with them.`,
      art: (c) => ({ bg: CITIES[cityOf(c.s)].bg, devil: dv(c), pose: 'hidden', actors: [{ id: 'player', mood: 'scared' }] }),
      options: [
        { label: 'Get your family out, then come back', run: (c) => { arcSet(c, 'family', 1); gain(c, { money: -800, stats: { sanity: 3 } }); return { text: 'You put your family on a train to the countryside. Your mother holds your face and makes you promise to be careful. You promise. You come back to the city that night.' }; } },
        { label: 'Leave with them', run: (c) => { arcSet(c, 'left', 1); gain(c, { stats: { sanity: 2 } }); return { text: 'You leave. On the train, you watch the city get smaller, and you feel something you do not want to name.' }; } },
        { label: 'Volunteer with the evacuation', show: (c) => c.s.age >= 16, run: (c) => { arcSet(c, 'volunteer', 1); gain(c, { stats: { resolve: 3 }, notoriety: 2 }); return { text: 'You spend a week helping the old and the sick onto buses. An old man gives you his late wife\'s good-luck charm. "She would have liked you," he says.' }; } },
      ],
    } },
  },
  {
    id: 'arc.calamity.2', start: 'main', stages: { main: {
      title: (c) => `${cap(dname(c))} wakes`,
      text: (c) => (arcGet(c, 'left')
        ? `You watch it on television from the countryside: ${dname(c)} rising over ${CITIES[cityOf(c.s)].name}. The reporter is crying. You recognise the street behind her.`
        : `It comes at dawn. ${cap(dname(c))} rises over ${CITIES[cityOf(c.s)].name}, and the city does what cities do: it screams, and it runs, and it burns. You are in the middle of it.`),
      art: (c) => ({ bg: 'ruins', devil: dv(c), pose: 'attack', fx: ['fire', 'blood'], actors: [{ id: 'player', mood: 'scared' }] }),
      options: [
        { label: 'Pull people out of the rubble', show: (c) => !arcGet(c, 'left'), hint: hintFor('strength', 50), run: (c) => { if (check(c, 'strength', 50)) { gain(c, { notoriety: 6, stats: { resolve: 4, sanity: -4 } }); arcSet(c, 'saved', 1); return { text: 'You dig until your hands bleed. Eleven people come out of the rubble alive because of you. You do not know their names. You will remember their faces forever.' }; } gain(c, { stats: { health: -18, sanity: -6 } }); return { text: 'A wall comes down on you. Someone digs you out. You never learn who.' }; } },
        { label: 'Go after the devil', show: (c) => !arcGet(c, 'left') && isHunter(c.s), run: (c) => { arcSet(c, 'fought', 1); return { text: `You go toward it while everyone else runs away from it. ${cap(dname(c))} sees you coming.`, chain: { scenario: 'hunt', vars: { devil: dv(c), story: 1 } } }; } },
        { label: 'Hide and survive', show: (c) => !arcGet(c, 'left'), run: (c) => { gain(c, { stats: { sanity: -10, health: -6 } }); return { text: 'You hide in a subway tunnel with two hundred strangers for three days. A child falls asleep on your lap. When you come out, the city is a different shape.' }; } },
        { label: 'Watch, helplessly', show: (c) => !!arcGet(c, 'left'), run: (c) => { gain(c, { stats: { sanity: -8 } }); return { text: 'You watch until the screen goes black. Then you go outside and stand in a rice field until it gets dark.' }; } },
      ],
    } },
  },
  {
    id: 'arc.calamity.3', start: 'main', stages: { main: {
      title: 'The city after',
      text: (c) => {
        const st = freeOf(c);
        const end = st === 'slain' ? `${cap(dname(c))} is dead. The city will rebuild.` : st === 'contracted' ? `${cap(dname(c))} is bound now, to you. People in the city do not know that. You hope they never do.` : `${cap(dname(c))} sank back into wherever it came from. It will wake again one day.`;
        return `A year later, the cranes are everywhere. ${end}\n\nThere is a memorial in the square with ${c.rng.int(300, 4000).toLocaleString('en-US')} names on it.${arcGet(c, 'saved') ? ' Eleven people who should be on it, are not, because of you.' : ''}`;
      },
      art: (c) => ({ bg: CITIES[cityOf(c.s)].bg, actors: [{ id: 'player', mood: 'sad' }] }),
      options: [
        { label: 'Lay flowers at the memorial', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: 6 } }); return { text: 'You lay white flowers and read the names. Some you knew. You stay until the evening, and so do a lot of other people.' }; } },
        { label: 'Help rebuild', run: (c) => { arcEnd(c); gain(c, { stats: { strength: 2, sanity: 4 }, money: 600 }); return { text: 'You spend weekends on building sites for a year. Every wall that goes up feels like an answer.' }; } },
      ],
    } },
  },
];

// ============================================================ The Bureau Academy

const academy: Scenario[] = [
  {
    id: 'arc.academy.1', start: 'main', stages: { main: {
      title: 'Junior hunter camp',
      text: (c) => `The Bureau runs a summer camp for teenagers who score well on its tests. You are one of them. So is ${full(c)}, who on the first night announces to the whole dormitory that ${they(c)} will be the youngest hunter in history, and then cries quietly in ${their(c)} bunk.`,
      art: (c) => pic(c, 'school', 'smirk', 'neutral'),
      options: [
        { label: (c) => `Talk to ${W(c)}`, run: (c) => { bond(c, 20); return { text: `${W(c)}'s parents were both hunters. Neither came home. "If I'm the best," ${they(c)} whispers, "it won't happen to me." You stay up talking until the instructor shouts at you both.` }; } },
        { label: 'Focus on training', hint: hintFor('strength', 40), run: (c) => { if (check(c, 'strength', 40)) { gain(c, { stats: { strength: 3, resolve: 2 } }); return { text: 'You top every drill. The instructor, a hunter with a prosthetic jaw, writes your name in a small notebook.' }; } gain(c, { stats: { health: -4 } }); return { text: 'You push too hard on day one and sprain your ankle. You spend the week in the infirmary, reading devil files.' }; } },
      ],
    } },
  },
  {
    id: 'arc.academy.2', start: 'main', stages: { main: {
      title: 'The live exercise',
      text: (c) => `The final exercise: a real devil, a small one, caught and caged for the trainees. Something goes wrong. The cage opens. ${W(c)} freezes, right in its path.`,
      art: (c) => pic(c, 'ruins', 'scared', 'scared', ['claws']),
      options: [
        { label: (c) => `Throw yourself between ${W(c)} and the devil`, hint: hintFor('resolve', 45), run: (c) => { if (check(c, 'resolve', 45)) { bond(c, 40); gain(c, { stats: { resolve: 4 }, notoriety: 3 }); arcSet(c, 'hero', 1); return { text: `You take the hit meant for ${W(c)} and put the devil down with a training sword. The instructor writes in his notebook for a long time.` }; } gain(c, { stats: { health: -16 } }); bond(c, 30); return { text: `You get between them. The devil gets you. The instructors put it down. ${W(c)} visits you in the infirmary every day.` }; } },
        { label: 'Shout instructions', hint: hintFor('smarts', 45), run: (c) => { if (check(c, 'smarts', 45)) { bond(c, 25); gain(c, { stats: { smarts: 3 } }); return { text: `"Left! Down! Now!" ${W(c)} does exactly what you say, and the devil goes over ${them(c)}. The instructor nods at you once.` }; } bond(c, 5); gain(c, { stats: { sanity: -5 } }); return { text: `${W(c)} cannot hear you. The instructors get there just in time.` }; } },
      ],
    } },
  },
  {
    id: 'arc.academy.3', start: 'main', stages: { main: {
      title: 'The offer',
      text: (c) => `On the last day, the instructor with the prosthetic jaw calls you into his office. ${arcGet(c, 'hero') ? '"You were stupid and brave. That is exactly what we need." ' : ''}There is a form on the desk: a guaranteed place in the Bureau the day you turn eighteen. ${W(c)} has already signed ${their(c)} copy.`,
      art: (c) => pic(c, 'bureau', 'happy', 'neutral'),
      options: [
        { label: 'Sign', run: (c) => { arcEnd(c); c.s = { ...c.s, flags: { ...c.s.flags, scouted: true } }; gain(c, { notoriety: 3, stats: { resolve: 2 } }); bond(c, 15); return { text: `You sign. Outside, ${W(c)} is waiting, grinning. "Partners," ${they(c)} says. "When we're old enough." The Bureau will remember you.` }; } },
        { label: 'Refuse', run: (c) => { arcEnd(c); bond(c, -10); return { text: `You leave the form on the desk. ${W(c)} does not understand. You are not sure you do either. You just know you want a different life.` }; } },
      ],
    } },
  },
];

const tier4Here = (s: { city?: string; devils: Record<string, { status: string }> }) => CONCEPTS.filter((c) => kitOf(c.key)?.tier === 4 && homeOf(c.key) === ((s.city ?? 'tokyo') as CityId) && (s.devils[c.key]?.status ?? 'free') === 'free');

registerArc(
  {
    id: 'arc.rival', title: 'The Other Contractor', minAge: 18, maxAge: 60, weight: 3.5,
    when: (s) => s.contracts.length > 0 && isHunter(s),
    start: (s, rng) => {
      const pool = CONCEPTS.filter((c) => !c.canon && kitOf(c.key) && (kitOf(c.key)!.tier ?? 1) >= 2 && (s.devils[c.key]?.status ?? 'free') === 'free');
      const d = rng.weighted(pool, (c) => c.weight);
      if (!d) return null;
      const [s2, vars] = companion(s, rng, 'rival', { ageOffset: rng.int(-3, 6), bond: -10, trait: rng.pick(['bold', 'cold', 'ambitious', 'cunning'] as const) });
      const [, s3] = ensureDevil(s2, d.key, rng);
      return [s3, { ...vars, devil: d.key }];
    },
    chapters: rival.map((x) => x.id), gap: [1, 2],
  },
  {
    id: 'arc.calamity', title: 'Calamity Season', minAge: 10, maxAge: 85, weight: 1.6,
    when: (s) => tier4Here(s).length > 0,
    start: (s, rng) => {
      const d = rng.pick(tier4Here(s));
      return [ensureDevil(s, d.key, rng)[1], { devil: d.key }];
    },
    chapters: calamity.map((x) => x.id), gap: [1, 1],
  },
  {
    id: 'arc.academy', title: 'The Academy', minAge: 14, maxAge: 17, weight: 4,
    when: (s) => s.stats.strength + s.stats.resolve > 80,
    start: (s, rng) => companion(s, rng, 'friend', { ageOffset: 0, bond: 0, trait: rng.pick(['bold', 'reckless', 'loyal'] as const) }),
    chapters: academy.map((x) => x.id), gap: [1, 1],
  },
);
register(...rival, ...calamity, ...academy);
export { npc };
