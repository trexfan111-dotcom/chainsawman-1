/** Story arcs, part B: haunted apartment, romance, the cult, the mentor. */
import { registerArc } from '../../core/arcs';
import { fightDetailed } from '../../core/combat';
import { devilFrom, pickFreeDevil } from '../../core/devils';
import { partnerOf } from '../../core/people';
import { arcEnd, arcGet, arcSet, check, gain, hintFor, register, setVar, type Ctx, type Scenario } from '../../core/story';
import { t } from '../../content/strings';
import { arcSurvive, bond, cap, companion, full, patch, pic, their, them, they, W } from './helpers';

function fight(c: Ctx, bonus: number, bias = 0.3) {
  const [d, s] = pickFreeDevil(c.s, c.rng, bias);
  c.s = s;
  const devil = d ?? devilFrom('fear.hounds', 30);
  const before = c.s;
  const r = fightDetailed(c.s, devil, c.rng, 'hunt', bonus, false);
  const [after, rescued] = arcSurvive(before, r.state, c.rng);
  c.s = after;
  if (rescued) setVar(c, 'rescued', 1);
  setVar(c, 'devil', devil.id);
  return { won: r.won, id: devil.id, name: t(devil.id) };
}

// =============================================================== 5. The haunted apartment

const apartment: Scenario[] = [
  {
    id: 'arc.apt.1', start: 'main', stages: { main: {
      title: 'A suspiciously cheap apartment',
      text: () => `You find an apartment for a third of the usual rent: two rooms, a balcony, a view of the river. The estate agent will not come past the doorway. "The previous tenant left in a hurry," he says, and hands you the keys at arm's length.\n\nThe first night, at 2:17 a.m., someone knocks three times. From inside the wardrobe.`,
      art: () => ({ bg: 'apartment', actors: [{ id: 'player', mood: 'scared' }] }),
      options: [
        { label: 'Open the wardrobe', hint: hintFor('resolve', 40), run: (c) => { arcSet(c, 'brave', 1); if (check(c, 'resolve', 40)) return { text: 'Nothing inside but empty hangers, swinging slightly. At the back, scratched into the wood: GET OUT.', art: { bg: 'apartment', actors: [{ id: 'player', mood: 'scared' }] } }; gain(c, { stats: { sanity: -6 } }); return { text: 'As your hand touches the handle, something on the other side grips it back.', art: { bg: 'apartment', actors: [{ id: 'player', mood: 'scared' }], fx: ['claws'] } }; } },
        { label: 'Knock back', run: (c) => { arcSet(c, 'knocked', 1); gain(c, { stats: { sanity: -2 } }); return { text: 'You knock three times. Silence. Then, very softly, something laughs.', art: { bg: 'apartment', actors: [{ id: 'player', mood: 'scared' }] } }; } },
        { label: 'Put headphones on and sleep', run: () => ({ text: 'You sleep badly. In the morning, the wardrobe door is open.', art: { bg: 'apartment', actors: [{ id: 'player', mood: 'neutral' }] } }) },
      ],
    } },
  },
  {
    id: 'arc.apt.2', start: 'main', stages: { main: {
      title: (c) => `${W(c)} from next door`,
      text: (c) => `The old woman next door, ${full(c)}, brings you pickled plums and a warning. "The boy who lived there before you," ${they(c)} says, "he talked to the wardrobe. Then one day he walked into it." ${cap(they(c))} pats your hand. "You seem nice. Don't talk to it."`,
      art: (c) => pic(c, 'home', 'sad'),
      options: [
        { label: 'Ask everything she knows', run: (c) => { bond(c, 20); arcSet(c, 'lore', 1); return { text: `Over tea, ${W(c)} tells you: the building was put up on the site of a burned-down orphanage. The thing in the walls is old, and lonely, and it collects.`, art: pic(c, 'home', 'neutral') }; } },
        { label: 'Laugh it off', run: (c) => { bond(c, -5); return { text: `"Ghost stories," you say. ${W(c)} gives you a look of profound pity.`, art: pic(c, 'home', 'sad') }; } },
        { label: 'Invite her to stay over one night as a witness', run: (c) => { bond(c, 15); arcSet(c, 'witness', 1); gain(c, { stats: { sanity: 4 } }); return { text: `${W(c)} brings a futon and a flask of sake. At 2:17 the knocking starts. ${cap(they(c))} raps on the wardrobe with ${their(c)} cane and shouts, "Not tonight!" It stops. You both laugh until you cry.`, art: pic(c, 'apartment', 'happy', 'happy') }; } },
      ],
    } },
  },
  {
    id: 'arc.apt.3', start: 'main', stages: { main: {
      title: 'Behind the wardrobe',
      text: (c) => `You finally move the wardrobe. Behind it is a door that is not on the floor plan. Behind the door, a staircase goes down further than the building does.${arcGet(c, 'lore') ? ' You think of the orphanage, and the children nobody came for.' : ''}\n\nAt the bottom, in the dark, something is singing a lullaby.`,
      art: () => ({ bg: 'void', actors: [{ id: 'player', mood: 'scared' }] }),
      options: [
        { label: 'Go down and fight it', run: (c) => { arcEnd(c); const r = fight(c, arcGet(c, 'brave') ? 12 : 4); if (r.won) { gain(c, { notoriety: 3, stats: { sanity: 4 } }); return { title: 'The thing below', text: `At the bottom waits ${r.name}, nested among a hundred children's shoes. You kill it. The next morning the door is gone, and the apartment feels, for the first time, empty in the good way.`, art: { bg: 'void', devil: r.id, pose: 'dead', actors: [{ id: 'player', mood: 'angry' }], fx: ['slash', 'blood_heavy'] } }; } gain(c, { stats: { sanity: -10 } }); return { title: 'You flee upward', text: `${cap(r.name)} is waiting. You barely make it back up the stairs. You move out the same night.`, art: { bg: 'void', devil: r.id, pose: 'attack', actors: [{ id: 'player', mood: 'scared' }], fx: ['claws', 'blood'] } }; } },
        { label: 'Sing the lullaby back', hint: hintFor('looks', 50), run: (c) => { arcEnd(c); if (check(c, 'looks', 50)) { gain(c, { stats: { sanity: 8, resolve: 3 } }); return { title: 'Lullaby', text: 'You sit on the stairs and sing the end of the lullaby, softly. The singing below stops. Something sighs, the sound of a very old loneliness ending, and the stairs fade into ordinary wall.', art: { bg: 'void', actors: [{ id: 'player', mood: 'sad' }], fx: ['sparks'] } }; } gain(c, { stats: { sanity: -12 } }); return { text: 'Your voice cracks. The singing stops. Then it starts again, much closer.', art: { bg: 'void', actors: [{ id: 'player', mood: 'scared' }], fx: ['claws'] } }; } },
        { label: 'Seal the door with concrete and move out', run: (c) => { arcEnd(c); gain(c, { money: -2000 }); bond(c, 10); return { text: `You pour concrete over the door, move out, and leave ${W(c)} your new address. ${cap(they(c))} sends pickled plums every New Year.`, art: pic(c, 'street_day', 'happy') }; } },
      ],
    } },
  },
];

// =============================================================== 6. Romance

const romance: Scenario[] = [
  {
    id: 'arc.love.1', start: 'main', stages: { main: {
      title: 'A real date',
      text: (c) => `${W(c)} has planned your first real date down to the minute: a rooftop restaurant, a walk along the river, a night view from the observation deck. ${cap(they(c))} is so nervous ${they(c)} has written it on a card.\n\nHalfway through dinner, ${they(c)} knocks over ${their(c)} wine onto your lap and looks like ${they(c)} wants to die.`,
      art: (c) => pic(c, 'bar', 'shy'),
      options: [
        { label: 'Laugh and pour yours on yourself too', run: (c) => { bond(c, 20); arcSet(c, 'laughter', 1); return { text: `You tip your glass into your own lap. The waiter is horrified. ${W(c)} laughs so hard ${they(c)} has to put ${their(c)} head on the table. It is the best date you have ever had.`, art: pic(c, 'bar', 'love', 'happy', ['hearts']) }; } },
        { label: 'Reassure them gently', run: (c) => { bond(c, 15); return { text: `You take ${their(c)} hand. "It's just wine," you say. "I'm still having a good time." ${cap(they(c))} relaxes, finally.`, art: pic(c, 'bar', 'happy', 'happy') }; } },
        { label: 'Get annoyed', run: (c) => { bond(c, -15); return { text: `You snap. ${W(c)} apologises for the rest of the night. The card goes in the bin.`, art: pic(c, 'bar', 'sad', 'angry') }; } },
      ],
    } },
  },
  {
    id: 'arc.love.2', start: 'main', stages: { main: {
      title: 'Meeting the family',
      text: (c) => `${W(c)} takes you home to meet ${their(c)} family. ${cap(their(c))} father sits at the head of the table and does not smile once. When he hears what you do for a living, he puts his chopsticks down.\n\n"My brother was eaten by a devil," he says. "Hunters were supposed to save him. Why should I trust my child with someone who chases death for money?"`,
      art: (c) => pic(c, 'home', 'scared'),
      options: [
        { label: 'Tell him the truth about why you do it', hint: hintFor('resolve', 50), run: (c) => { if (check(c, 'resolve', 50)) { bond(c, 15); arcSet(c, 'blessing', 1); return { text: `You tell him about the first person you could not save. He listens. At the end, he pours you a drink himself. ${W(c)} squeezes your hand under the table so hard it hurts.`, art: pic(c, 'home', 'love', 'sad') }; } return { text: 'He listens politely and is not convinced. Dinner is very quiet.', art: pic(c, 'home', 'sad', 'sad') }; } },
        { label: 'Charm the rest of the family', hint: hintFor('looks', 45), run: (c) => { if (check(c, 'looks', 45)) { bond(c, 10); arcSet(c, 'family', 1); return { text: `By dessert ${W(c)}'s grandmother is showing you baby photos and ${their(c)} little sister has asked you to teach her to fight. Even the father almost smiles.`, art: pic(c, 'home', 'happy', 'happy') }; } return { text: 'Your jokes fall flat. The grandmother pretends to be asleep.', art: pic(c, 'home', 'sad') }; } },
        { label: 'Argue back', run: (c) => { bond(c, -10); arcSet(c, 'feud', 1); return { text: `You argue. He argues. ${W(c)} cries in the car on the way home.`, art: pic(c, 'home', 'sad', 'angry') }; } },
      ],
    } },
  },
  {
    id: 'arc.love.3', start: 'main', stages: { main: {
      title: 'The fight',
      text: (c) => `You come home from a hunt with three cracked ribs and someone else's blood in your hair. ${W(c)} is waiting up. ${cap(they(c))} does not shout. That is worse.\n\n"I sit here every night," ${they(c)} says quietly, "waiting for the phone call that says you're dead. I can't keep doing this."`,
      art: (c) => pic(c, 'apartment', 'sad', 'sad', ['blood']),
      options: [
        { label: 'Promise to be more careful', run: (c) => { bond(c, 10); arcSet(c, 'careful', 1); return { text: `${W(c)} holds you very carefully, because of the ribs. "Promise," ${they(c)} says. You promise. You both know it might not be a promise you can keep.`, art: pic(c, 'apartment', 'love', 'sad') }; } },
        { label: 'Offer to quit hunting', show: (c) => c.s.career.track !== 'none', run: (c) => { bond(c, 30); arcSet(c, 'quit', 1); c.s = { ...c.s, career: { track: 'none', rank: 0, performance: 0, years: 0 } }; gain(c, { stats: { sanity: 6 } }); return { title: 'A different life', text: `You hand in your badge the next morning. ${W(c)} does not stop smiling for a week.`, art: pic(c, 'apartment', 'love', 'happy', ['hearts']) }; } },
        { label: '"This is who I am."', run: (c) => { bond(c, -20); arcSet(c, 'distant', 1); return { text: `${W(c)} nods slowly. ${cap(they(c))} sleeps on the couch. Something has changed.`, art: pic(c, 'apartment', 'sad', 'neutral') }; } },
      ],
    } },
  },
  {
    id: 'arc.love.4', start: 'main', stages: { main: {
      title: (c) => `${W(c)} is gone`,
      text: (c) => `You come home and the door is open. ${W(c)}'s phone is on the floor, still lit. On the wall, written in something dark: the devil you hunted last month wants you to come and find it.\n\nIt took ${W(c)} to get to you.`,
      art: () => ({ bg: 'apartment', actors: [{ id: 'player', mood: 'angry' }], fx: ['blood_heavy'] }),
      options: [
        {
          label: (c) => `Go and get ${W(c)} back`,
          run: (c) => {
            const r = fight(c, 12 + (arcGet(c, 'careful') ? 6 : 0), 0.5);
            if (r.won) { bond(c, 40); arcSet(c, 'saved', 1); return { title: 'Rescued', text: `You find ${W(c)} in the nest of ${r.name}, alive, furious, and holding a broken chair leg. Together you kill it. ${cap(they(c))} kisses you in the wreckage, covered in devil blood. "Took you long enough."`, art: pic(c, 'ruins', 'love', 'angry', ['slash', 'blood_heavy'], r.id, 'dead') }; }
            arcEnd(c); patch(c, { alive: false }); gain(c, { stats: { sanity: -25 } });
            return { title: 'Too late', text: `You find ${W(c)} in the nest of ${r.name}. You are too late, and then you are not strong enough. You crawl out alone.`, art: pic(c, 'ruins', 'dead', 'sad', ['blood_heavy'], r.id, 'attack') };
          },
        },
        {
          label: 'Offer the devil yourself in exchange',
          run: (c) => {
            bond(c, 50); arcSet(c, 'saved', 1); gain(c, { stats: { health: -30, sanity: -10 } });
            return { title: 'A trade', text: `You walk into its nest unarmed and offer yourself. It lets ${W(c)} go first. Then it takes its time with you. Hunters find you two days later, barely alive. ${W(c)} has not left the hospital since.`, art: pic(c, 'hospital', 'sad', 'sad', ['blood_heavy']) };
          },
        },
      ],
    } },
  },
  {
    id: 'arc.love.5', start: 'main', stages: { main: {
      title: 'Forever',
      text: (c) => `${W(c)} wakes you at dawn and drags you to the observation deck from your first date. The city is pink and gold below you.\n\n"I nearly lost you," ${they(c)} says. "So I'm not wasting any more time." ${cap(they(c))} holds out a ring.${arcGet(c, 'blessing') ? ` "My father already said yes," ${they(c)} adds. "He made me promise to ask you properly."` : ''}`,
      art: (c) => pic(c, 'rooftop', 'love', 'shy', ['hearts']),
      options: [
        { label: 'Yes', run: (c) => { arcEnd(c); patch(c, { role: 'spouse' }); bond(c, 25); gain(c, { stats: { sanity: 15 } }); return { title: 'Married', text: `The wedding is small, loud and absolutely perfect.${arcGet(c, 'family') ? ` ${W(c)}'s grandmother dances with everybody.` : ''} When ${W(c)} says ${their(c)} vows, ${their(c)} voice breaks on "until death," and everyone pretends not to notice.`, art: pic(c, 'shrine', 'love', 'love', ['hearts']) }; } },
        { label: 'Not yet', run: (c) => { arcEnd(c); bond(c, -10); return { text: `${W(c)} smiles bravely. "Then I'll ask again next sunrise," ${they(c)} says. "And the one after that."`, art: pic(c, 'rooftop', 'sad', 'sad') }; } },
      ],
    } },
  },
];

// =============================================================== 7. The cult of the red moon

const cult: Scenario[] = [
  {
    id: 'arc.cult.1', start: 'main', stages: { main: {
      title: 'An invitation',
      text: (c) => `${full(c)}, a kind ${npcAge(c)} in your building, invites you to a "community meeting". It is in a rented hall that smells of incense. Everyone is warm and welcoming and wears a small red pin shaped like a moon.\n\nAt the end, the speaker says devils are not monsters. They are gods, waiting to be loved properly.`,
      art: (c) => pic(c, 'bar', 'happy'),
      options: [
        { label: 'Go back next week', run: (c) => { bond(c, 15); arcSet(c, 'member', 1); gain(c, { stats: { sanity: 3 } }); return { text: `They remember your name. They bring you food when you are sick. It is the most anyone has cared about you in years.`, art: pic(c, 'bar', 'happy', 'happy') }; } },
        { label: 'Report it to the Bureau', run: (c) => { arcSet(c, 'informant', 1); gain(c, { notoriety: 2 }); return { text: `The Bureau asks you to keep going, and to report back.`, art: { bg: 'bureau', actors: [{ id: 'player', mood: 'neutral' }] } }; } },
        { label: 'Never go back', run: (c) => { arcEnd(c); bond(c, -10); return { text: `You never go back. ${W(c)} stops saying hello in the stairwell.`, art: pic(c, 'apartment', 'sad') }; } },
      ],
    } },
  },
  {
    id: 'arc.cult.2', start: 'main', stages: { main: {
      title: 'The inner circle',
      text: (c) => `You are invited to the inner circle. In a basement, twelve people kneel around a circle of red chalk. In the centre is a jar. In the jar, something with too many eyes is watching you.\n\n${W(c)} takes your hand. "Feed it a drop," ${they(c)} whispers. "It will remember you when it wakes."`,
      art: (c) => pic(c, 'void', 'happy', undefined, ['fire']),
      options: [
        { label: 'Give it a drop of blood', run: (c) => { arcSet(c, 'fed', 1); gain(c, { stats: { health: -2, sanity: -5 } }); bond(c, 10); return { text: 'You prick your finger. The eyes in the jar close in pleasure. Everyone in the circle sighs at once.', art: pic(c, 'void', 'love', 'scared', ['blood']) }; } },
        { label: 'Pretend to, and memorise faces', hint: hintFor('smarts', 50), run: (c) => { arcSet(c, 'evidence', 1); if (check(c, 'smarts', 50)) return { text: 'You fake the cut and memorise every face in the room. Two of them are Bureau officers.', art: pic(c, 'void', 'happy', 'neutral') }; bond(c, -20); return { text: `${W(c)} sees that your finger is not bleeding. ${cap(they(c))} says nothing. ${cap(they(c))} does not need to.`, art: pic(c, 'void', 'angry', 'scared') }; } },
        { label: 'Knock over the jar and run', run: (c) => { arcEnd(c); gain(c, { stats: { sanity: -6 } }); patch(c, { role: 'rival', bond: -70 }); return { text: `The jar shatters. Something small and wet scuttles into the dark. Twelve people scream. You run, and keep running, and someone in a red pin follows you home every night for a month.`, art: pic(c, 'void', 'angry', 'scared', ['blood']) }; } },
      ],
    } },
  },
  {
    id: 'arc.cult.3', start: 'main', stages: { main: {
      title: 'The summoning',
      text: (c) => `On the night of the red moon, the cult gathers in the old karaoke bar. The circle is drawn in real blood now. The jar is open.\n\n"We need a vessel," says the speaker, and every head turns to you. ${W(c)} is crying. "I told them you were the kindest person I know," ${they(c)} says. "I'm so sorry."`,
      art: (c) => pic(c, 'karaoke', 'sad', 'scared', ['fire']),
      options: [
        { label: 'Fight your way out', run: (c) => { arcEnd(c); const r = fight(c, arcGet(c, 'evidence') ? 15 : 5, 0.4); if (r.won) { gain(c, { notoriety: 8 }); return { title: 'The circle breaks', text: `The half-summoned thing, ${r.name}, tears loose and you kill it in the middle of the circle. The cultists scatter. ${W(c)} stays, kneeling in the blood, and lets the Bureau take ${them(c)}.`, art: pic(c, 'karaoke', 'sad', 'angry', ['slash', 'blood_heavy'], r.id, 'dead') }; } gain(c, { stats: { sanity: -15 } }); return { title: 'Taken', text: `${cap(r.name)} pours into the circle and into you, for a moment. You wake in a hospital with no memory of the night, and a red moon tattooed on your wrist.`, art: { bg: 'hospital', actors: [{ id: 'player', mood: 'scared' }] } }; } },
        { label: 'Call the Bureau you have been feeding', show: (c) => !!arcGet(c, 'informant') || !!arcGet(c, 'evidence'), run: (c) => { arcEnd(c); gain(c, { notoriety: 10, money: 8000 }); patch(c, { role: 'rival', bond: -60 }); return { title: 'The raid', text: `You press the button in your pocket. The doors come down. Hunters pour in. ${W(c)} looks at you as they lead ${them(c)} away. "You were never one of us," ${they(c)} says.`, art: pic(c, 'karaoke', 'angry', 'neutral', ['cuffs']) }; } },
        { label: (c) => `Convince ${W(c)} to run with you`, hint: hintFor('looks', 55), run: (c) => { arcEnd(c); if (check(c, 'looks', 55)) { bond(c, 40); return { title: 'Escape', text: `"Come with me," you say. ${W(c)} looks at the circle, then at you, and takes your hand. You run together out into the red night and do not stop until dawn.`, art: pic(c, 'street_night', 'love', 'scared') }; } gain(c, { stats: { sanity: -10 } }); return { text: `${W(c)} shakes ${their(c)} head and steps into the circle in your place. You do not stay to see what happens.`, art: pic(c, 'karaoke', 'sad', 'scared', ['fire']) }; } },
      ],
    } },
  },
];

const npcAge = (c: Ctx) => {
  const r = c.s.relationships.find((x) => x.id === c.vars.npc);
  return r ? `${c.s.age + r.ageOffset}-year-old` : 'neighbour';
};

// =============================================================== 8. The mentor

const mentor: Scenario[] = [
  {
    id: 'arc.mentor.1', start: 'main', stages: { main: {
      title: 'The old hunter',
      text: (c) => `There is an old dojo at the end of your street with a broken sign. Inside, an elderly hunter named ${full(c)} is beating a sandbag with a wooden sword. ${cap(they(c))} is missing three fingers and one ear, and moves faster than anyone you have ever seen.\n\n"You've been watching me for a week," ${they(c)} says without turning around. "Either come in or go home."`,
      art: (c) => pic(c, 'school', 'smirk'),
      options: [
        { label: 'Come in and ask to be taught', run: (c) => { bond(c, 20); arcSet(c, 'student', 1); return { text: `${W(c)} hands you a broom. "First lesson," ${they(c)} says. "Sweep." You sweep for a month before ${they(c)} lets you touch a sword.`, art: pic(c, 'school', 'smirk', 'happy') }; } },
        { label: 'Challenge them', hint: hintFor('strength', 70), run: (c) => { bond(c, 10); arcSet(c, 'student', 1); if (check(c, 'strength', 70)) return { text: `You land one hit. One. ${W(c)} stares at you, then laughs until ${they(c)} coughs. "Tomorrow, six a.m."`, art: pic(c, 'school', 'happy', 'smirk') }; gain(c, { stats: { health: -6 } }); return { text: `${W(c)} puts you on the floor without seeming to move. "Tomorrow, six a.m.," ${they(c)} says. "You need a lot of work."`, art: pic(c, 'school', 'smirk', 'sad') }; } },
        { label: 'Go home', run: (c) => { arcEnd(c); return { text: 'You go home. The dojo is torn down two years later.', art: { bg: 'street_day', actors: [{ id: 'player', mood: 'neutral' }] } }; } },
      ],
    } },
  },
  {
    id: 'arc.mentor.2', start: 'main', stages: { main: {
      title: 'Training',
      text: (c) => `${W(c)} trains you like ${they(c)} is trying to break you. Dawn runs up the shrine steps. Hours of footwork. Sparring until you cannot lift your arms. ${cap(they(c))} never praises you. Once, when ${they(c)} thinks you are not looking, you see ${them(c)} smile at your form.`,
      art: (c) => pic(c, 'shrine', 'smirk', 'angry'),
      options: [
        { label: 'Focus on swordwork', run: (c) => { bond(c, 10); gain(c, { stats: { strength: 6, resolve: 2 } }); return { text: 'By winter, your blade is a blur.', art: pic(c, 'school', 'happy', 'smirk') }; } },
        { label: 'Learn how devils think', run: (c) => { bond(c, 10); gain(c, { stats: { smarts: 5, resolve: 2 } }); return { text: `${W(c)} teaches you fear the way a doctor teaches anatomy. "Every devil is a fear," ${they(c)} says. "Understand the fear, and you know where to cut."`, art: pic(c, 'home', 'neutral', 'neutral') }; } },
        { label: 'Learn to hold your nerve', run: (c) => { bond(c, 10); gain(c, { stats: { resolve: 6, sanity: 3 } }); return { text: `${W(c)} sits you in front of a caged devil for an hour a day until you stop shaking.`, art: pic(c, 'bureau', 'neutral', 'scared', undefined, 'fear.vending', 'idle') }; } },
      ],
    } },
  },
  {
    id: 'arc.mentor.3', start: 'main', stages: { main: {
      title: (c) => `${W(c)}'s story`,
      text: (c) => `On the anniversary of something, ${W(c)} gets very drunk and tells you. Forty years ago, ${they(c)} had a squad of five. A devil took them one by one in a single night. ${cap(they(c))} was the only one it let live. "So I'd remember," ${they(c)} says. "It's still out there. It sends me a postcard every year."\n\n${cap(they(c))} shows you one. It says only: SOON.`,
      art: (c) => pic(c, 'bar', 'sad'),
      options: [
        { label: 'Promise to help them finish it', run: (c) => { bond(c, 25); arcSet(c, 'vow', 1); return { text: `${W(c)} looks at you for a long time. "Don't make promises to old men," ${they(c)} says. But ${they(c)} squeezes your shoulder on the way out.`, art: pic(c, 'bar', 'sad', 'angry') }; } },
        { label: 'Just listen', run: (c) => { bond(c, 15); return { text: `You listen until dawn. In the morning, ${W(c)} pretends none of it happened.`, art: pic(c, 'bar', 'sad', 'sad') }; } },
      ],
    } },
  },
  {
    id: 'arc.mentor.4', start: 'main', stages: { main: {
      title: 'The last postcard',
      text: (c) => `A postcard arrives at the dojo. It says: TONIGHT.\n\n${W(c)} is already putting on armour that does not fit any more. "Stay here," ${they(c)} tells you. "This is mine."`,
      art: (c) => pic(c, 'school', 'angry'),
      options: [
        {
          label: 'Go with them',
          run: (c) => {
            arcEnd(c);
            const r = fight(c, 20 + (arcGet(c, 'vow') ? 8 : 0), 0.7);
            if (r.won) { bond(c, 40); gain(c, { notoriety: 6 }); return { title: 'Finished', text: `${cap(r.name)} has been waiting forty years. It was not expecting two of you. When it is over, ${W(c)} sits down in the rubble and weeps, for the first time in forty years, for five people only ${they(c)} remembers.`, art: pic(c, 'ruins', 'sad', 'angry', ['slash', 'blood_heavy'], r.id, 'dead') }; }
            patch(c, { alive: false }); gain(c, { stats: { sanity: -15, resolve: 6 }, money: 10000 });
            return { title: 'The old hunter falls', text: `You fight together. ${W(c)} shoves you out of the way of the killing blow and takes it ${them(c)}self. ${cap(their(c))} will leaves you the dojo, ${their(c)} sword, and a note: Don't make promises to old men. Thank you for keeping this one.`, art: pic(c, 'ruins', 'dead', 'sad', ['blood_heavy'], r.id, 'attack') };
          },
        },
        {
          label: 'Stay, as they asked',
          run: (c) => {
            arcEnd(c);
            patch(c, { alive: false });
            gain(c, { stats: { sanity: -10 }, money: 10000 });
            return { title: 'Alone', text: `You stay. ${W(c)} does not come back. They find the devil dead beside ${them(c)}, so ${they(c)} won, in the end. ${cap(they(c))} leaves you everything ${they(c)} owned.`, art: pic(c, 'graveyard', 'dead', 'sad') };
          },
        },
      ],
    } },
  },
];

registerArc(
  { id: 'arc.apartment', title: 'The Apartment', minAge: 18, maxAge: 60, weight: 3, start: (s, rng) => companion(s, rng, 'friend', { gender: 'f', ageOffset: rng.int(45, 60), bond: 10, trait: 'kind' }), chapters: apartment.map((x) => x.id), gap: [1, 1] },
  { id: 'arc.romance', title: 'Love Story', minAge: 17, maxAge: 60, weight: 6, when: (s) => partnerOf(s)?.role === 'partner', start: (s) => [s, { npc: partnerOf(s)!.id }], chapters: romance.map((x) => x.id), gap: [1, 2] },
  { id: 'arc.cult', title: 'The Red Moon', minAge: 20, maxAge: 65, weight: 2.5, start: (s, rng) => companion(s, rng, 'friend', { ageOffset: rng.int(5, 25), bond: 20, trait: rng.pick(['kind', 'cheerful', 'loyal'] as const) }), chapters: cult.map((x) => x.id), gap: [1, 2] },
  { id: 'arc.mentor', title: 'The Old Hunter', minAge: 12, maxAge: 24, weight: 5, start: (s, rng) => companion(s, rng, 'friend', { ageOffset: rng.int(45, 55), bond: 5, trait: rng.pick(['cold', 'calm', 'bold'] as const) }), chapters: mentor.map((x) => x.id), gap: [1, 3] },
);

register(...apartment, ...romance, ...cult, ...mentor);
export { cap };
