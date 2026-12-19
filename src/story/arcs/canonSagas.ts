/**
 * Canon sagas: long storylines that tie canon devils together.
 *  - The Gun Devil's Flesh (hunters): a special division hunting devils grown fat on
 *    fragments of the Gun Devil, ending face to face with the Gun Devil itself.
 *  - The Four Horsemen (anyone): Famine, War, Control and Death each touch your life,
 *    and in the end they all want the same thing from you.
 * Both are priority arcs, like the single-devil canon storylines.
 */
import { registerArc } from '../../core/arcs';
import { isHunter } from '../../core/careers';
import { fightDetailed } from '../../core/combat';
import { devilFrom } from '../../core/devils';
import { arcEnd, arcGet, arcSet, check, gain, hintFor, register, setVar, type Ctx, type Scenario } from '../../core/story';
import type { ArtSpec, Devil, Mood } from '../../core/types';
import { arcSurvive, bond, cap, companion, full, npc, their, them, they, W } from './helpers';

const free = (c: Ctx, key: string) => (c.s.devils[key]?.status ?? 'free') === 'free';
const scene = (c: Ctx, bg: string, mood: Mood, devil?: string, pose: ArtSpec['pose'] = 'idle', fx: string[] = [], withNpc = true): ArtSpec => ({
  bg,
  devil,
  pose,
  fx,
  actors: [{ id: 'player', mood }, ...(withNpc && npc(c)?.alive ? [{ id: npc(c)!.id }] : [])],
});

/** A fight against a devil grown from Gun Devil flesh. Does not touch the real Gun Devil's record. */
function fragmentFight(c: Ctx, fear: number, bonus: number) {
  const d: Devil = { ...devilFrom('fear.gun', fear), id: `frag.gun.${c.s.age}` };
  const before = c.s;
  const r = fightDetailed(c.s, d, c.rng, 'hunt', bonus, false);
  const [after, rescued] = arcSurvive(before, r.state, c.rng);
  c.s = after;
  if (rescued) setVar(c, 'rescued', 1);
  return r.won;
}

// ============================================================ The Gun Devil's Flesh

const gun: Scenario[] = [
  {
    id: 'saga.gun.1', start: 'main', stages: { main: {
      title: 'Special Division',
      text: (c) => `A woman you have never met is waiting in your apartment when you get home. She has a Bureau badge, a cigarette she is not smoking, and a folder with your name on it.\n\n"Twelve years ago, the Gun Devil killed thousands of people in ninety seconds," she says. "Then it was wounded, and pieces of it scattered. Every devil that eats a piece gets stronger. We hunt those devils, and we take the pieces, and one day we put the Gun Devil down for good."\n\nShe slides the folder across the table. "We lose a lot of people. You will be partnered with ${full(c)}. ${cap(they(c))} lost ${their(c)} whole family in the ninety seconds."`,
      art: (c) => scene(c, 'apartment', 'neutral'),
      options: [
        { label: 'Sign up', run: (c) => { arcSet(c, 'joined', 1); bond(c, 15); gain(c, { stats: { resolve: 3 }, notoriety: 2 }); return { text: `You sign. ${W(c)} is waiting downstairs, leaning on a car, and looks you up and down without a word. Then ${they(c)} holds out a hand. "Try not to die before I learn your name."`, art: scene(c, 'street_night', 'smirk') }; } },
        { label: 'Ask what the pieces are for', run: (c) => { arcSet(c, 'joined', 1); arcSet(c, 'suspicious', 1); gain(c, { stats: { smarts: 2 } }); return { text: '"Evidence," she says, and smiles, and does not explain. You sign anyway. You keep thinking about that smile.', art: scene(c, 'apartment', 'neutral') }; } },
        { label: 'Refuse', run: (c) => { arcEnd(c); return { text: 'She shrugs, takes the folder, and leaves the cigarette on your table. It is still not lit. You never see her again.', art: scene(c, 'apartment', 'neutral', undefined, 'idle', [], false) }; } },
      ],
    } },
  },
  {
    id: 'saga.gun.2', start: 'main', stages: { main: {
      title: 'The first piece',
      text: (c) => `Your first fragment hunt. A Leech-class devil in the underground mall has eaten a piece of Gun Devil flesh, and it is three times the size it should be. It has learned to shoot. Nobody knows how. It just points, and things die.\n\n${W(c)} checks ${their(c)} weapon twice, then a third time. "Stay behind me," ${they(c)} says. "If you hear it click, get down."`,
      art: (c) => scene(c, 'subway', 'scared'),
      options: [
        { label: 'Go in together', hint: hintFor('resolve', 45), run: (c) => {
          const won = fragmentFight(c, 52, check(c, 'resolve', 45) ? 12 : 0);
          if (won) { bond(c, 20); gain(c, { money: 4000, notoriety: 4 }); arcSet(c, 'pieces', 1); return { text: `It clicks. You both get down. Then you are up again and on it, and ${W(c)} drives a blade into its eye while you hold it. Inside it, a lump of black flesh, still warm, still twitching. ${W(c)} seals it in a lead box, and for the first time, ${they(c)} smiles at you.`, art: scene(c, 'subway', 'happy', 'fear.gun', 'dead', ['blood_heavy']) }; }
          bond(c, 10); return { text: `It clicks. You are not fast enough. You wake up in hospital with ${W(c)} asleep in the chair beside your bed, still in ${their(c)} bloody clothes. The fragment got away.`, art: scene(c, 'hospital', 'sad', undefined, 'idle', ['blood']) };
        } },
        { label: 'Lure it out with yourself as bait', hint: hintFor('strength', 55), run: (c) => {
          const won = fragmentFight(c, 52, check(c, 'strength', 55) ? 18 : -6);
          if (won) { bond(c, 25); gain(c, { money: 4000, notoriety: 6 }); arcSet(c, 'pieces', 1); return { text: `You stand in the open and let it aim at you. It fires. You move. ${W(c)} comes in from behind and ends it. "You are insane," ${they(c)} says afterwards, and buys you dinner.`, art: scene(c, 'subway', 'smirk', 'fear.gun', 'dead', ['blood_heavy']) }; }
          return { text: 'You stand in the open and let it aim at you. It does not miss.', art: scene(c, 'subway', 'sad', 'fear.gun', 'attack', ['blood_heavy']) };
        } },
      ],
    } },
  },
  {
    id: 'saga.gun.3', start: 'main', stages: { main: {
      title: 'A traitor in the division',
      text: (c) => `Three fragment teams are wiped out in one week. Every time, the devil knew exactly where they would be. Somebody is selling the division to the devils.\n\nThen you find the evidence, by accident, in ${W(c)}'s locker: a receipt from a foreign embassy, and a lead box, empty.${arcGet(c, 'suspicious') ? '\n\nYou think of the woman\'s smile, and her word: evidence.' : ''}`,
      art: (c) => scene(c, 'bureau', 'scared'),
      options: [
        { label: (c: Ctx) => `Confront ${W(c)} privately`, hint: hintFor('looks', 45), run: (c) => {
          if (check(c, 'looks', 45)) { bond(c, 20); arcSet(c, 'truth', 1); return { text: `${W(c)} goes white, then laughs, then cries. "It's not me. They planted it. Someone wants us to stop looking at them." ${cap(they(c))} shows you the real trail: up, very high up, in the Bureau itself. You believe ${them(c)}.`, art: scene(c, 'rooftop', 'sad') }; }
          bond(c, -30); arcSet(c, 'broken', 1); return { text: `${W(c)} denies it. You do not believe ${them(c)}. Something breaks between you, and does not mend.`, art: scene(c, 'rooftop', 'angry') };
        } },
        { label: 'Report it to the division', run: (c) => { bond(c, -50); arcSet(c, 'reported', 1); gain(c, { notoriety: 3 }); return { text: `${W(c)} is arrested in front of everyone. ${cap(they(c))} does not look at you once. Two weeks later, the real traitor is found, and ${W(c)} is released, and never speaks to you again.`, art: scene(c, 'bureau', 'sad') }; } },
        { label: 'Follow the trail yourself', hint: hintFor('smarts', 55), run: (c) => {
          if (check(c, 'smarts', 55)) { arcSet(c, 'truth', 1); gain(c, { stats: { smarts: 3 }, notoriety: 5 }); return { text: 'You follow the money. It goes up, and up, to a deputy director who has been selling fragments abroad for years. You expose him. The woman with the cigarette shakes your hand, and does not smile.', art: scene(c, 'bureau', 'smirk') }; }
          gain(c, { stats: { health: -14 } }); return { text: 'You get too close. Someone tries to run you off the road on the way home. You survive, barely, and find nothing.', art: scene(c, 'street_night', 'sad', undefined, 'idle', ['blood']) };
        } },
      ],
    } },
  },
  {
    id: 'saga.gun.4', start: 'main', stages: { main: {
      title: (c) => (free(c, 'fear.gun') ? 'Ninety seconds' : 'The last fragment'),
      text: (c) => (free(c, 'fear.gun')
        ? `The division has gathered enough pieces. Something has noticed. At 11:04 a.m., every alarm in the city goes off at once. The Gun Devil is coming back for its flesh.\n\nYou and ${npc(c)?.alive ? W(c) : 'what is left of your team'} are standing on the roof of the division building, with the lead boxes behind you. On the horizon, something is walking toward the city, and the sound it makes is every gunshot you have ever heard, at once, forever.`
        : 'The Gun Devil is gone, but its flesh is not. The last and largest fragment has been eaten by something in the harbour. It is not the Gun Devil. It is close enough.'),
      art: (c) => scene(c, free(c, 'fear.gun') ? 'ruins' : 'river', 'scared', 'fear.gun', 'attack', ['sparks']),
      options: [
        { label: 'Fight it', show: (c) => free(c, 'fear.gun'), run: (c) => { arcSet(c, 'faced', 1); return { text: 'You open the lead boxes, one by one, and the pieces of the Gun Devil scream for their body. It comes for them. It comes for you.', art: scene(c, 'ruins', 'angry', 'fear.gun', 'attack', ['sparks', 'slash']), chain: { scenario: 'hunt', vars: { devil: 'fear.gun', story: 1 } } }; } },
        { label: 'Offer it the pieces, for a price', show: (c) => free(c, 'fear.gun') && c.s.age >= 16, run: (c) => { arcSet(c, 'faced', 1); return { text: 'You hold up a lead box. Everything stops. The Gun Devil, very far away, is listening.', art: scene(c, 'ruins', 'scared', 'fear.gun', 'offer'), chain: { scenario: 'contract', vars: { devil: 'fear.gun', ctx: 'storyline', discount: 1 } } }; } },
        { label: 'Evacuate as many people as you can', run: (c) => { arcSet(c, 'saved', 1); gain(c, { stats: { sanity: -8, resolve: 4 }, notoriety: 6 }); return { text: 'You spend ninety seconds that feel like a year pulling people into the subway. When it is over, a hundred and twelve people owe you their lives. You never learn how many you could not reach.', art: scene(c, 'subway', 'sad', undefined, 'idle', ['blood']) }; } },
        { label: 'Hunt the harbour fragment', show: (c) => !free(c, 'fear.gun'), hint: hintFor('strength', 60), run: (c) => {
          const won = fragmentFight(c, 78, check(c, 'strength', 60) ? 15 : 0);
          if (won) { gain(c, { money: 12000, notoriety: 10 }); arcSet(c, 'faced', 1); return { text: 'The last piece of the Gun Devil comes out of the harbour in a lead box. You take it to the incinerator yourself and watch it burn. It screams, in gunfire, until it stops.', art: scene(c, 'river', 'smirk', 'fear.gun', 'dead', ['blood_heavy']) }; }
          return { text: 'It drags you into the harbour. You come up, somehow, coughing blood, and it is gone.', art: scene(c, 'river', 'sad', 'fear.gun', 'attack', ['blood_heavy']) };
        } },
      ],
    } },
  },
  {
    id: 'saga.gun.5', start: 'main', stages: { main: {
      title: 'After the guns',
      text: (c) => {
        const partner = npc(c)?.alive ? `${W(c)} is there, older, with a scar across ${their(c)} jaw you remember ${them(c)} getting.` : `You go to ${full(c)}'s grave first, and tell ${them(c)} everything.`;
        const end = c.s.devils['fear.gun']?.status === 'slain' ? 'The Gun Devil is dead. For the first time in your life, the newspapers have nothing to say about guns at all.'
          : c.s.devils['fear.gun']?.status === 'contracted' ? 'The Gun Devil is bound to you. Every enemy you face knows it. Some nights you hear the ninety seconds, very quietly, inside your own chest.'
          : 'The Gun Devil is still out there, somewhere, walking.';
        return `The division is disbanded a year later. ${end}\n\nAt the last meeting, the woman with the cigarette finally lights it. ${partner}`;
      },
      art: (c) => scene(c, 'bar', 'neutral'),
      options: [
        { label: 'Drink to the ones who did not make it', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: 6 } }); bond(c, 10); return { text: 'You read the names, all of them, out loud. It takes an hour. Nobody interrupts.' }; } },
        { label: 'Walk away and never talk about it again', run: (c) => { arcEnd(c); gain(c, { stats: { resolve: 3, sanity: -2 } }); return { text: 'You do not go to the last meeting. You hear the cigarette was lit anyway.' }; } },
      ],
    } },
  },
];

// ============================================================ The Four Horsemen

const HORSE: Record<string, [string, string]> = {
  'fear.famine': ['Famine', 'the market'],
  'fear.war': ['War', 'the recruiting office'],
  'fear.control': ['Control', 'the tea room'],
  'fear.death': ['Death', 'the funeral'],
};

const horsemen: Scenario[] = [
  {
    id: 'saga.four.1', start: 'main', stages: { main: {
      title: 'Four strangers at a crossing',
      text: () => 'At the scramble crossing, when the lights change, four strangers do not move. Everybody else streams around them. One is starving thin. One is wearing a uniform from no army that exists. One is a polite woman with gentle eyes. One you cannot look at directly, and when you try, you feel very old.\n\nAll four of them turn their heads, at the same moment, and look at you. Then the lights change again, and they are gone.',
      art: (c) => scene(c, 'street_day', 'scared', undefined, 'idle', ['fade'], false),
      options: [
        { label: 'Try to follow them', hint: hintFor('smarts', 50), run: (c) => { arcSet(c, 'followed', 1); if (check(c, 'smarts', 50)) { gain(c, { stats: { smarts: 2 } }); return { text: 'You lose them in the crowd, but you find a note on the pavement where they stood, in four different hands: WE WILL EACH COME ONCE. CHOOSE WELL.', art: scene(c, 'street_day', 'scared', undefined, 'idle', [], false) }; } gain(c, { stats: { sanity: -5 } }); return { text: 'You chase shadows for an hour and end up back at the crossing. The lights are red. They stay red for a very long time.', art: scene(c, 'street_day', 'scared', undefined, 'idle', [], false) }; } },
        { label: 'Go home and tell no one', run: (c) => { gain(c, { stats: { sanity: -3 } }); return { text: 'You go home. You lock the door. You do not sleep. Somewhere in the city, four old powers have taken an interest in you, and you have no idea why.', art: scene(c, 'apartment', 'scared', undefined, 'idle', [], false) }; } },
      ],
    } },
  },
  ...(['fear.famine', 'fear.war', 'fear.control'] as const).map((key, i): Scenario => {
    const [name, place] = HORSE[key];
    const texts: Record<string, string> = {
      'fear.famine': 'The supermarkets near you are empty. At the street market, one stall is full of food, and the gaunt stranger from the crossing is running it. "For you," it says, holding out a peach that is perfect in every way. "Everyone else has to pay. You only have to promise me one thing, later."',
      'fear.war': 'You are walking past a recruiting office that was not there yesterday. The stranger in the impossible uniform is standing in the doorway, and every poster in the window has your face on it. "You would be magnificent," it says. "Give me a cause and I will give you an army."',
      'fear.control': 'You are invited, in a letter that arrives on your pillow, to tea. The polite woman from the crossing pours. "The others are crude," she says. "They want to use you. I only want you to be happy. Isn\'t that what everyone wants? To be told exactly what to do, and to be happy doing it?"',
    };
    return {
      id: `saga.four.${i + 2}`, start: 'main', stages: { main: {
        title: `${name} comes to ${place}`,
        text: (c) => (free(c, key) ? texts[key] : `${name} does not come. Something has happened to it. The other Horsemen are angry, and you can feel them looking for whoever did it.`),
        art: (c) => scene(c, key === 'fear.famine' ? 'festival' : key === 'fear.war' ? 'street_day' : 'cafe', 'scared', free(c, key) ? key : undefined, 'offer', [], false),
        options: [
          { label: 'Listen to its offer', show: (c) => free(c, key) && c.s.age >= 16, run: (c) => { arcSet(c, `heard:${key}`, 1); return { text: `${name} smiles, and tells you its price.`, chain: { scenario: 'contract', vars: { devil: key, ctx: 'storyline' } } }; } },
          { label: 'Refuse it to its face', hint: hintFor('resolve', 55), show: (c) => free(c, key), run: (c) => {
            arcSet(c, `refused:${key}`, 1);
            if (check(c, 'resolve', 55)) { gain(c, { stats: { resolve: 4 } }); return { text: `${name} looks at you for a long time. "Interesting," it says. "Nobody refuses." It leaves. You are shaking for an hour, and you have never been prouder.` }; }
            gain(c, { stats: { sanity: -8, health: -6 } }); return { text: `You try. Your voice does not work. ${name} pats your cheek, gently, and leaves you sitting there, and you do not stop shaking for a day.` };
          } },
          { label: 'Attack it', show: (c) => free(c, key), run: (c) => { arcSet(c, `fought:${key}`, 1); return { text: `You go for ${name}. It is almost delighted.`, chain: { scenario: 'hunt', vars: { devil: key, story: 1 } } }; } },
          { label: 'Go on', show: (c) => !free(c, key), run: () => ({ text: 'One fewer. The rest are still out there.' }) },
        ],
      } },
    };
  }),
  {
    id: 'saga.four.5', start: 'main', stages: { main: {
      title: 'The fourth rider',
      text: (c) => {
        const said = ['fear.famine', 'fear.war', 'fear.control'].filter((k) => arcGet(c, `refused:${k}`)).length;
        const bound = ['fear.famine', 'fear.war', 'fear.control'].filter((k) => c.s.devils[k]?.status === 'contracted').length;
        const slain = ['fear.famine', 'fear.war', 'fear.control'].filter((k) => c.s.devils[k]?.status === 'slain').length;
        const sum = slain ? `You have killed ${slain} of them. Nobody has ever done that.` : bound ? `You carry ${bound} of them inside you now.` : said ? `You refused ${said} of them to their faces.` : 'You have met them all, and you are still yourself.';
        return `Years after the crossing, you are sitting with someone you love in a hospital corridor, and the fourth stranger sits down beside you. You still cannot look at it. "${sum}" it says. "The others wanted you because you are useful. I only came to tell you something.\n\nI will come for you one day, like I come for everyone. But not today. You have earned not today."`;
      },
      art: (c) => scene(c, 'hospital', 'sad', free(c, 'fear.death') ? 'fear.death' : undefined, 'idle', ['fade'], false),
      options: [
        { label: 'Thank it', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: 8, resolve: 3 }, lifespan: 2 }); return { text: 'You thank Death. It seems surprised. When you look again, the seat beside you is empty, and warm, and you feel two years lighter.' }; } },
        { label: 'Ask it when', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: -6 } }); return { text: `It tells you. You wish it had not. You never tell anyone. You count down, quietly, every birthday.` }; } },
        { label: 'Bargain with it now', show: (c) => free(c, 'fear.death') && c.s.age >= 16, run: (c) => { arcEnd(c); return { text: 'You ask Death for a deal. It sighs. "Everyone does, in the end."', chain: { scenario: 'contract', vars: { devil: 'fear.death', ctx: 'storyline' } } }; } },
      ],
    } },
  },
];

registerArc(
  { id: 'saga.gun', title: "The Gun Devil's Flesh", minAge: 18, maxAge: 55, weight: 4, priority: true, when: (s) => isHunter(s), start: (s, rng) => companion(s, rng, 'friend', { ageOffset: rng.int(-3, 5), bond: 0, trait: rng.pick(['cold', 'loyal', 'violent', 'calm'] as const) }), chapters: gun.map((x) => x.id), gap: [1, 2] },
  { id: 'saga.four', title: 'The Four Horsemen', minAge: 20, maxAge: 70, weight: 1.4, priority: true, start: (s) => [s, {}], chapters: horsemen.map((x) => x.id), gap: [2, 4] },
);
register(...gun, ...horsemen);
export { bond };
