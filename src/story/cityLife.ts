/** Everyday scenes that only happen in one city. */
import { registerVignette } from '../core/arcs';
import type { CityId } from '../core/bestiary';
import { check, gain, hintFor, register, type Ctx } from '../core/story';
import { moodFor, playerMental } from '../core/traits';
import type { Deltas, StatKey } from '../core/types';

type O = [label: string, stat: StatKey | null, diff: number, ok: string, bad: string, win: Deltas, lose?: Deltas];
interface CV { id: string; city: CityId; title: string; bg: string; ages: [number, number]; text: string; opts: O[] }

const CV: CV[] = [
  { id: 'tokyo_rush', city: 'tokyo', title: 'Rush hour', bg: 'train', ages: [12, 80], text: 'The morning train is so full the station staff are pushing people in with white gloves. Somewhere in the crush, a hand that is far too cold takes yours.', opts: [
    ['Squeeze it, hard', 'strength', 40, 'Something yelps, high and small, and lets go. The carriage gets slightly roomier.', 'It squeezes back harder. You get off three stops early with purple fingers.', { stats: { resolve: 2 } }, { stats: { health: -4 } }],
    ['Stay perfectly still', 'resolve', 35, 'You stay still. The hand lets go at the next stop. You never find out whose it was.', 'You panic and elbow a salaryman in the face.', { stats: { sanity: 1 } }, { stats: { sanity: -4 } }],
  ] },
  { id: 'tokyo_crossing', city: 'tokyo', title: 'The scramble crossing', bg: 'street_day', ages: [10, 90], text: 'Three thousand people cross the scramble at once, from every direction. Halfway across, everyone around you stops walking and stands perfectly still. Except you.', opts: [
    ['Keep walking', 'resolve', 45, 'You keep walking. By the time you reach the kerb, everyone is moving again, laughing, as if nothing happened.', 'You stop too. You lose a minute you will never get back, and you know something looked at you.', { stats: { resolve: 2 } }, { stats: { sanity: -5 } }],
    ['Look up', null, 0, 'On the giant screen above the crossing, for one frame, there is a face that is not an advert. Then it is gone.', '', { stats: { sanity: -2, smarts: 1 } }],
  ] },
  { id: 'yoko_chinatown', city: 'yokohama', title: 'Lantern festival', bg: 'festival', ages: [6, 90], text: 'Chinatown is full of lanterns and lion dancers for the new year. One of the lions breaks from the dance and walks straight up to you, and its eyes are not painted on.', opts: [
    ['Feed it a red envelope', null, 0, 'It takes the envelope in its jaws, bows deeply, and dances away. You feel luckier than you have in years.', '', { money: -100, stats: { sanity: 5 } }],
    ['Bow back', 'looks', 30, 'The lion bows lower. The crowd cheers. An old man presses a lucky charm into your hand.', 'The lion snorts and knocks your hat off. The crowd laughs.', { stats: { sanity: 4 } }, { stats: { sanity: -1 } }],
  ] },
  { id: 'yoko_ferry', city: 'yokohama', title: 'The night ferry', bg: 'harbor', ages: [12, 90], text: 'On the night ferry across the bay, the engine stops in the middle of the water. In the silence, something big bumps the hull, gently, once.', opts: [
    ['Look over the side', 'resolve', 50, 'A vast eye looks back at you from just under the surface, considers you, and sinks away. The engine starts.', 'You lean too far and nearly go in. A deckhand grabs your collar.', { stats: { smarts: 2 } }, { stats: { sanity: -6 } }],
    ['Stay in your seat', null, 0, 'You stay put. After ten minutes, the engine starts again. Nobody says a word until the dock.', '', { stats: { sanity: -2 } }],
  ] },
  { id: 'nagoya_castle_fish', city: 'nagoya', title: 'The golden fish', bg: 'castle', ages: [6, 90], text: 'The news says one of the golden fish on the castle roof has gone missing overnight. Thieves, they think. You saw something gold swimming through the moat last night.', opts: [
    ['Tell the castle guards', 'looks', 40, 'The guards laugh, then drain the moat. They find the fish at the bottom, swimming. It goes back on the roof, and nobody explains it.', 'They laugh you out of the gate.', { notoriety: 1, stats: { sanity: 3 } }],
    ['Go back and watch the moat', null, 0, 'At midnight, the fish swims to the wall, climbs it, and settles back on the roof. It winks at you.', '', { stats: { sanity: 4 } }],
  ] },
  { id: 'nagoya_factory', city: 'nagoya', title: 'Factory whistle', bg: 'office', ages: [16, 70], text: 'You pick up a shift at a parts factory. At 3 a.m., the whistle blows for a shift change that does not exist, and the old workers all stop and bow toward line four.', opts: [
    ['Bow with them', null, 0, 'You bow. The old foreman nods at you, approving. Your pay packet is a little thicker that week.', '', { money: 600, stats: { sanity: 1 } }],
    ['Ask why', 'looks', 35, '"Respect," an old woman whispers. "It took my husband. It does not take people who bow."', 'Nobody answers. Someone moves you to a different line the next day.', { stats: { smarts: 2 }, money: 400 }, { money: 300 }],
  ] },
  { id: 'kyoto_maiko', city: 'kyoto', title: 'Gion at dusk', bg: 'street_night', ages: [12, 90], text: 'In the lantern lanes of the old district, a young apprentice geisha in a white mask hurries past you, then stops and turns. "You can see me?" she whispers. Nobody else on the street has noticed her.', opts: [
    ['"Yes. Are you lost?"', 'looks', 35, 'She smiles, relieved, and asks you to walk her to a teahouse that closed a hundred years ago. You do. At the door, she bows and is gone, and the door is just a wall.', 'She looks at you with sudden suspicion and vanishes.', { stats: { sanity: 4 } }, { stats: { sanity: -3 } }],
    ['Pretend you cannot', null, 0, 'You walk on. Behind you, she starts to cry. You hear it for three streets.', '', { stats: { sanity: -3 } }],
  ] },
  { id: 'kyoto_temple_bell', city: 'kyoto', title: 'The temple bell', bg: 'shrine', ages: [8, 90], text: 'New Year\'s Eve. The great temple bell is struck a hundred and eight times, once for each human desire. The monks let you swing the log for the last strike.', opts: [
    ['Strike with everything you have', 'strength', 40, 'The bell rings so deep you feel it in your teeth. For a moment, every want in you goes quiet.', 'You barely make a sound. The monks are kind about it.', { stats: { sanity: 8, resolve: 2 } }, { stats: { sanity: 3 } }],
    ['Strike gently, and make a wish', null, 0, 'A soft, clear note. You make your wish. You do not tell anyone.', '', { stats: { sanity: 6 } }],
  ] },
  { id: 'osaka_comedy', city: 'osaka', title: 'Open mic', bg: 'bar', ages: [16, 80], text: 'Your friends drag you to a comedy club in the entertainment district and sign you up for the open mic without asking. You are on next.', opts: [
    ['Go up and kill it', 'looks', 50, 'Your story about a devil drill brings the house down. The club owner gives you a free drink and says come back.', 'Silence. One cough. A man at the back laughs, sympathetically. It is the worst four minutes of your life.', { stats: { sanity: 7, looks: 1 } }, { stats: { sanity: -5 } }],
    ['Refuse and heckle your friends instead', null, 0, 'You heckle them so hard the audience takes your side. It is the best night out in months.', '', { stats: { sanity: 5 } }],
  ] },
  { id: 'osaka_haggle', city: 'osaka', title: 'The market', bg: 'street_day', ages: [12, 90], text: 'In the covered market, a stall owner is selling a devil tooth "guaranteed genuine". It might be. It is humming slightly.', opts: [
    ['Haggle for it', 'smarts', 45, 'You get it for a third of the price. It hums in your pocket for a week, then stops. You feel safer, somehow.', 'You pay double. It is a pig\'s tooth painted black.', { money: -300, stats: { resolve: 2 } }, { money: -900 }],
    ['Warn the stall owner', null, 0, 'He laughs, then looks at the tooth again, then wraps it very carefully and puts it away.', '', { stats: { sanity: 1 } }],
  ] },
  { id: 'sapporo_snow_fest', city: 'sapporo', title: 'Snow festival', bg: 'snow', ages: [6, 90], text: 'At the snow festival, a team of students is carving a giant devil out of ice. One of them asks if you want to help with the face.', opts: [
    ['Carve the face', 'smarts', 35, 'Your face is terrifying. It wins a prize. People take photos of it for weeks.', 'Your face looks like a confused potato. It also wins a prize, for comedy.', { stats: { sanity: 6 } }, { stats: { sanity: 4 } }],
    ['Just watch, with hot cocoa', null, 0, 'You watch the sculpture come together under floodlights, warm hands around a cup. Perfect.', '', { stats: { sanity: 5 } }],
  ] },
  { id: 'sapporo_bear_road', city: 'sapporo', title: 'Bear on the road', bg: 'snow', ages: [12, 90], text: 'Driving back from the hills, a bear steps into your headlights and stops. It does not run. It looks at the car, considering.', opts: [
    ['Honk and flash your lights', 'resolve', 40, 'It flinches and lumbers off into the trees. You drive home very fast.', 'It charges. The bonnet crumples. You reverse a hundred metres in the dark.', { stats: { resolve: 2 } }, { stats: { health: -8 }, money: -2000 }],
    ['Turn off the engine and wait', null, 0, 'You wait twenty minutes in the dark. It sniffs the window once, very close, then leaves.', '', { stats: { sanity: -3, resolve: 1 } }],
  ] },
  { id: 'sendai_tanabata', city: 'sendai', title: 'Star wishes', bg: 'festival', ages: [6, 90], text: 'At the star festival, the arcades are hung with enormous paper streamers. You find a wish slip tied to a bamboo branch, already written, in your handwriting, with tomorrow\'s date.', opts: [
    ['Read it', 'resolve', 40, 'It says: "I hope I chose right." You do not know what you will choose. But you feel calmer knowing you will.', 'It says something you never repeat. You do not sleep.', { stats: { sanity: 4 } }, { stats: { sanity: -6 } }],
    ['Leave it unread', null, 0, 'You tie it back on the branch, tighter. Some things you do not need to know.', '', { stats: { sanity: 2 } }],
  ] },
  { id: 'sendai_tremor', city: 'sendai', title: 'A small quake', bg: 'apartment', ages: [6, 90], text: 'The apartment shakes. Just a small quake. Everyone in Sendai knows what to do. Everyone also knows the feeling of waiting to see if it gets bigger.', opts: [
    ['Get under the table', null, 0, 'You wait it out under the table, counting. It stops at eleven. You stay under there until twenty, just in case.', '', { stats: { sanity: -1 } }],
    ['Check on the old neighbour', 'strength', 30, 'You get her out to the street safely. She insists on giving you pickled plums every week afterwards.', 'A shelf falls on your arm on the way.', { stats: { sanity: 4 } }, { stats: { health: -5 } }],
  ] },
  { id: 'fukuoka_yatai', city: 'fukuoka', title: 'Stall talk', bg: 'ramen', ages: [16, 90], text: 'At a river stall, the man on the next stool turns out to be a hunter from the Kyushu branch. After three beers he offers to tell you how to kill anything with a mining pick.', opts: [
    ['Listen to every word', null, 0, 'Most of it is nonsense. Some of it is very, very useful.', '', { stats: { smarts: 2, resolve: 1 } }],
    ['Buy the next round', null, 0, 'He tells you about the stall that moves, and the cook with no face. Then he cries about his wife. You walk him home.', '', { money: -60, stats: { sanity: 3 } }],
  ] },
  { id: 'fukuoka_ash', city: 'fukuoka', title: 'Ash day', bg: 'street_day', ages: [6, 90], text: 'The volcano to the south is coughing. Grey ash falls on the city like dirty snow. Everyone walks around with umbrellas, sweeping their doorsteps, used to it.', opts: [
    ['Help sweep the street', null, 0, 'You sweep with your neighbours. By evening the street is clean and you know everyone\'s name.', '', { stats: { sanity: 3, strength: 1 } }],
    ['Climb up to look at the mountain', 'resolve', 40, 'From the hill you see it, glowing at the top, a red eye in the dusk. It is beautiful, and it is alive.', 'The ash gets in your lungs. You cough for a week.', { stats: { sanity: 4 } }, { stats: { health: -6 } }],
  ] },
  { id: 'naha_eisa', city: 'naha', title: 'Eisa drums', bg: 'festival', ages: [6, 90], text: 'The summer drum dance comes down your street: dancers with big drums, spinning, shouting, sending the ancestors\' spirits home. One dancer at the back has no feet.', opts: [
    ['Join the dance', 'strength', 35, 'You dance until dawn. At the end, the dancer with no feet bows to you and walks into the sea, home.', 'You trip, and the drums keep going over you. You laugh anyway.', { stats: { sanity: 7 } }, { stats: { sanity: 3 } }],
    ['Clap from the side', null, 0, 'The drums shake your chest. You feel every ancestor you ever had, standing behind you.', '', { stats: { sanity: 5 } }],
  ] },
  { id: 'naha_reef', city: 'naha', title: 'Snorkelling', bg: 'beach', ages: [10, 80], text: 'The reef is impossibly bright: fish like jewels, coral like a city. Far below, where the reef drops into the deep, something pale is waving to you.', opts: [
    ['Swim down to it', 'strength', 50, 'It is a child\'s ghost, smiling, pointing at a lost ring on the sand. You bring it up. An old woman on the beach starts to cry when she sees it.', 'You go too deep and come up choking, with burning lungs.', { stats: { sanity: 6 } }, { stats: { health: -10 } }],
    ['Wave back and stay up top', null, 0, 'You wave back. It waves again, then sinks into the blue.', '', { stats: { sanity: 2 } }],
  ] },
];

for (const v of CV) {
  register({
    id: `local.${v.id}`, start: 'main', stages: { main: {
      title: v.title, text: v.text,
      art: (c: Ctx) => ({ bg: v.bg, actors: [{ id: 'player', mood: moodFor(playerMental(c.s)) }] }),
      options: v.opts.map(([label, stat, diff, ok, bad, win, lose]) => ({
        label,
        hint: stat ? hintFor(stat, diff) : undefined,
        run: (c: Ctx) => {
          const good = stat ? check(c, stat, diff) : true;
          gain(c, good ? win : lose ?? {});
          return { text: good ? ok : bad, art: { bg: v.bg, actors: [{ id: 'player', mood: good ? 'happy' : 'sad' }] } };
        },
      })),
    } },
  });
  registerVignette({ id: `local.${v.id}`, minAge: v.ages[0], maxAge: v.ages[1], weight: 2.5, when: (s) => (s.city ?? 'tokyo') === v.city });
}
