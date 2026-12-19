/**
 * City scenes: arriving somewhere new, and exploring where you live. Every city has its
 * own landmark, its own food and nights, its own local speciality, and its own devils;
 * following a rumour leads to a devil that haunts that city.
 */
import type { CityId } from '../core/bestiary';
import { homeOf, kitOf } from '../core/bestiary';
import { CITIES } from '../core/cities';
import { CONCEPTS, ensureDevil } from '../core/devils';
import { check, gain, hintFor, register, type Ctx, type Scenario } from '../core/story';
import { moodFor, playerMental } from '../core/traits';
import type { ArtSpec, Deltas, Mood, StatKey } from '../core/types';
import { t } from '../content/strings';

interface Spot {
  label: string;
  bg: string;
  stat: StatKey | null;
  diff: number;
  ok: string;
  bad?: string;
  gain: Deltas;
  loss?: Deltas;
}
interface CityText {
  arrive: string;
  explore: string;
  landmark: Spot;
  night: Spot;
  special: Spot;
  rumour: string;
}

const TEXT: Record<CityId, CityText> = {
  tokyo: {
    arrive: 'The train pulls into Tokyo Station and the city hits you like weather: millions of people, all in a hurry, a sky full of screens. Somewhere under all of it, the Bureau\'s headquarters, and more devils than anywhere else in Japan.',
    explore: 'Tokyo never runs out of streets. You have a free day and a city of fourteen million in front of you.',
    landmark: { label: 'Climb the old red tower at dusk', bg: 'tower', stat: null, diff: 0, ok: 'From the observation deck the city goes on to the edge of the world in every direction. Somewhere out there, a district goes dark, all at once, then lights up again. Nobody else notices.', gain: { stats: { sanity: 5 } } },
    night: { label: 'Drink in a six-seat bar in a back alley', bg: 'bar', stat: 'looks', diff: 35, ok: 'The bartender is a retired hunter with one hand. By midnight, everyone in the bar is your friend, and he tells you which districts to avoid.', bad: 'You say the wrong thing to the wrong regular. You leave with a split lip.', gain: { stats: { sanity: 5, smarts: 1 } }, loss: { stats: { health: -6 } } },
    special: { label: 'Visit the Bureau headquarters', bg: 'bureau', stat: 'resolve', diff: 40, ok: 'You talk your way past the front desk and spend an afternoon with the archive clerk. You learn more about devils than school ever taught you.', bad: 'Security escorts you out, politely, and takes your photograph.', gain: { stats: { smarts: 3 }, notoriety: 1 } },
    rumour: 'A taxi driver tells you about something in the subway that nobody official will talk about.',
  },
  yokohama: {
    arrive: 'Yokohama smells of salt and diesel. Container cranes stand over the bay like giant birds, and down in Chinatown the lanterns are already lit. Out past the breakwater, the water is a very dark blue.',
    explore: 'You have the day. The port, the lanterns, the long sea wall: Yokohama is all yours.',
    landmark: { label: 'Walk the harbour at sunset', bg: 'harbor', stat: null, diff: 0, ok: 'Ships come in from everywhere in the world. A sailor on a freighter waves at you. Far out in the bay, something long surfaces for a moment, and is gone.', gain: { stats: { sanity: 5 } } },
    night: { label: 'Eat your way through Chinatown', bg: 'festival', stat: null, diff: 0, ok: 'Pork buns, soup dumplings, sesame balls, more pork buns. An old woman at a stall reads your palm for free and goes quiet.', gain: { stats: { sanity: 6, health: 2 }, money: -60 } },
    special: { label: 'Work a night shift on the docks', bg: 'harbor', stat: 'strength', diff: 40, ok: 'Hard work, good money, and the foreman pays cash. The other dockers tell you never to go near container row nine after dark.', bad: 'A crate swings loose and catches you across the back.', gain: { money: 900, stats: { strength: 2 } }, loss: { stats: { health: -8 }, money: 300 } },
    rumour: 'A fisherman shows you a scale the size of a dinner plate that came up in his nets.',
  },
  nagoya: {
    arrive: 'Nagoya is wide streets and factory towers, and above it all the castle with its golden fish catching the sun. Beyond the city, the mountains are dark green and very quiet.',
    explore: 'A free day in Nagoya: the castle, the factories, and the forests just beyond.',
    landmark: { label: 'Climb the castle keep', bg: 'castle', stat: null, diff: 0, ok: 'From the top of the keep you can see the whole plain to the mountains. An old guide tells you the golden fish were put there to protect the castle from fire. "From other things too," he says, and does not explain.', gain: { stats: { sanity: 4, smarts: 1 } } },
    night: { label: 'Eat miso katsu with factory workers', bg: 'ramen', stat: null, diff: 0, ok: 'The night shift fills the restaurant at two in the morning. They talk about a machine on line four that runs when nobody switches it on.', gain: { stats: { sanity: 4, health: 2 }, money: -50 } },
    special: { label: 'Hike into the mountains', bg: 'snow', stat: 'strength', diff: 45, ok: 'You walk all day through cedar forests and come back sunburnt and strong. You saw bear tracks the size of dinner plates. You did not see the bear.', bad: 'You get lost. You hear buzzing in the trees, very loud, very close, and run until you find the road.', gain: { stats: { strength: 3, health: 3 } }, loss: { stats: { health: -10 } } },
    rumour: 'A hiker at the station shows you a photo of a hornet nest as big as a house.',
  },
  kyoto: {
    arrive: 'Kyoto is temple roofs and quiet lanes, maple trees and wooden houses older than most countries. Every corner feels watched. In a city this old, something probably is watching.',
    explore: 'A free day in Kyoto. A thousand temples, and a thousand years of things left unsaid.',
    landmark: { label: 'Walk the tunnel of red gates up the mountain', bg: 'torii', stat: 'resolve', diff: 30, ok: 'Thousands of red gates, one after another, up the mountain. Near the top, it is very quiet. You feel calmer than you have in years.', bad: 'Near the top, you count the gates on the way down, and there are more than there were on the way up.', gain: { stats: { sanity: 7 } }, loss: { stats: { sanity: -5 } } },
    night: { label: 'Watch the lanterns along the old river', bg: 'river', stat: null, diff: 0, ok: 'Paper lanterns drift on the river for the dead. A woman in a white kimono stands on the far bank, watching you. When a boat passes between you, she is gone.', gain: { stats: { sanity: 5 } } },
    special: { label: 'Study with an old temple priest', bg: 'shrine', stat: 'smarts', diff: 40, ok: 'The priest teaches you sutras for warding, and how to tell a spirit from a devil. "Mostly," he says, "it does not matter."', bad: 'You fall asleep during the sutras. The priest is not angry. He is disappointed, which is worse.', gain: { stats: { smarts: 3, resolve: 2 } } },
    rumour: 'A temple guide warns you not to be on Ichijo Street after midnight.',
  },
  osaka: {
    arrive: 'Osaka is loud. The neon signs are taller than the buildings, the canals glitter, and everybody is eating, arguing or selling something. You like it immediately.',
    explore: 'Osaka on a free day: food, neon, canals, and money changing hands everywhere you look.',
    landmark: { label: 'Wander the neon canal district', bg: 'street_night', stat: null, diff: 0, ok: 'Giant signs, crowds, music from every doorway. You laugh more in one evening than you have in months.', gain: { stats: { sanity: 6 } } },
    night: { label: 'Eat until you can\'t move', bg: 'ramen', stat: null, diff: 0, ok: 'Takoyaki, okonomiyaki, kushikatsu, beer. A stall owner refuses to let you pay because you remind him of his son.', gain: { stats: { sanity: 6, health: 2 }, money: -40 } },
    special: { label: 'Play the back-room tables', bg: 'bar', stat: 'smarts', diff: 50, ok: 'You read the table perfectly. You walk out with a thick envelope and three new enemies.', bad: 'The house always wins. Tonight it wins your rent.', gain: { money: 2500 }, loss: { money: -1500 } },
    rumour: 'A drunk at the counter swears a shark in a suit lent him money last week.',
  },
  sapporo: {
    arrive: 'Sapporo is white. The snow is piled two metres high along the streets, and your breath hangs in the air. Beyond the city, the wilderness goes on and on, and the bears own it.',
    explore: 'A cold, clear day in Sapporo. Snow, steam rising from the ramen shops, and the long white silence of the north.',
    landmark: { label: 'Walk among the snow sculptures', bg: 'snow', stat: null, diff: 0, ok: 'Castles, dragons, whole temples carved from snow. One sculpture, at the end of the row, is of something nobody will admit to carving.', gain: { stats: { sanity: 6 } } },
    night: { label: 'Warm up with miso ramen', bg: 'ramen', stat: null, diff: 0, ok: 'The best bowl of ramen in your life, steaming, in a tiny shop while a blizzard rattles the windows. The owner gives you a second bowl free because the storm is so bad.', gain: { stats: { sanity: 5, health: 4 }, money: -30 } },
    special: { label: 'Learn to survive the wilderness', bg: 'snow', stat: 'resolve', diff: 50, ok: 'An old Ainu hunter teaches you to read tracks in the snow, to build a shelter, and when to run. You will never be lost in the cold again.', bad: 'A whiteout catches you on the trail. You lose a toe to frostbite.', gain: { stats: { resolve: 3, strength: 2 } }, loss: { stats: { health: -12 } } },
    rumour: 'A trucker tells you about drivers found frozen in their cars after the whiteouts, smiling.',
  },
  sendai: {
    arrive: 'Sendai is a city of trees, wide avenues lined with zelkova, and beyond it the coast. People here are quiet and kind, and they do not talk about the sea unless you ask.',
    explore: 'A free day in Sendai: tree-lined avenues, the old castle hill, the coast, and the mountains behind.',
    landmark: { label: 'Visit the old castle ruins', bg: 'shrine', stat: null, diff: 0, ok: 'The castle is gone, but the samurai lord still rides his bronze horse over the city. At the top of the hill, you swear you hear hooves.', gain: { stats: { sanity: 4, resolve: 1 } } },
    night: { label: 'Go to the summer star festival', bg: 'festival', stat: null, diff: 0, ok: 'Huge paper streamers hang down the arcades. You write a wish on a slip of paper and tie it to a bamboo branch. You do not tell anyone what you wished for.', gain: { stats: { sanity: 6 } } },
    special: { label: 'Help on the coast', bg: 'beach', stat: 'resolve', diff: 35, ok: 'You spend the day clearing debris and planting trees on the new sea wall. An old man thanks you and tells you about his wife, who the sea took. He says she still walks the beach.', bad: 'The work is hard and the stories are harder. You go home heavy.', gain: { stats: { sanity: 4, resolve: 3 } }, loss: { stats: { sanity: -4 } } },
    rumour: 'A fisherman says the drowned still knock on doors that are not there any more.',
  },
  fukuoka: {
    arrive: 'Fukuoka is warm and easy, with river stalls lit up at night and a volcano breathing on the horizon. The people talk fast and laugh loud, and the ramen is the best in Japan, they tell you, several times.',
    explore: 'A free day in Fukuoka. Night stalls, an old castle, the sea, and a smoking mountain to the south.',
    landmark: { label: 'Take a trip to the volcano', bg: 'burning', stat: 'resolve', diff: 30, ok: 'You stand at the crater rim and look down into the smoking dark. The ground is warm under your boots. It feels alive. It is.', bad: 'The volcano coughs. You are covered in ash and run with everyone else.', gain: { stats: { sanity: 4, resolve: 2 } }, loss: { stats: { health: -6 } } },
    night: { label: 'Eat at the river night stalls', bg: 'ramen', stat: null, diff: 0, ok: 'Tonkotsu ramen at a stall by the river, shoulder to shoulder with salarymen and students. The cook tells you a stall that moves every night serves its last bowl to someone who never leaves.', gain: { stats: { sanity: 6, health: 2 }, money: -30 } },
    special: { label: 'Soak in a mountain hot spring', bg: 'onsen', stat: null, diff: 0, ok: 'The water is hot and mineral-heavy and you soak until every ache is gone.', gain: { stats: { health: 8, sanity: 4 }, money: -80 } },
    rumour: 'A miner\'s widow tells you the old shafts call to people at night.',
  },
  naha: {
    arrive: 'Naha is warm wind and blue water, red-tiled roofs with stone lions guarding every one. The sea is impossibly clear. Under the beauty, the island remembers everything that has ever happened to it.',
    explore: 'A free day in Naha. Coral beaches, old castle walls, and the sea.',
    landmark: { label: 'Walk the old castle walls', bg: 'ruins', stat: null, diff: 0, ok: 'The walls of the old kingdom curve over the hill like waves of stone. An old woman selling flowers at the gate tells you about the king\'s guardians. "Still here," she says.', gain: { stats: { sanity: 5, smarts: 1 } } },
    night: { label: 'Swim at night in the warm sea', bg: 'beach', stat: 'strength', diff: 30, ok: 'The sea glows blue around you where you move. You float on your back and look at more stars than you knew existed.', bad: 'Something brushes your leg in the dark, and burns.', gain: { stats: { sanity: 8 } }, loss: { stats: { health: -10 } } },
    special: { label: 'Learn karate at an old dojo', bg: 'school', stat: 'strength', diff: 40, ok: 'The old master watches you for an hour, then nods once. You train until your hands bleed. You are faster than you were.', bad: 'The master throws you through a paper wall. "Again," he says.', gain: { stats: { strength: 3, resolve: 2 } }, loss: { stats: { health: -5, strength: 1 } } },
    rumour: 'A diver tells you about a jellyfish nobody can see that stopped her partner\'s heart.',
  },
};

const pic = (c: Ctx, bg: string, mood?: Mood): ArtSpec => ({ bg, actors: [{ id: 'player', mood: mood ?? moodFor(playerMental(c.s)) }] });

function spotOption(spot: Spot) {
  return {
    label: spot.label,
    hint: spot.stat ? hintFor(spot.stat, spot.diff) : undefined,
    run: (c: Ctx) => {
      const ok = spot.stat ? check(c, spot.stat, spot.diff) : true;
      gain(c, ok ? spot.gain : spot.loss ?? {});
      return { text: ok ? spot.ok : spot.bad ?? spot.ok, art: pic(c, spot.bg, ok ? 'happy' : 'sad') };
    },
  };
}

/** A free devil that haunts this city. */
function localDevil(c: Ctx, city: CityId): string | undefined {
  const free = CONCEPTS.filter((d) => homeOf(d.key) === city && (c.s.devils[d.key]?.status ?? 'free') === 'free');
  if (!free.length) return undefined;
  return c.rng.weighted(free, (d) => d.weight)?.key;
}

function cityScene(id: CityId): Scenario {
  const T = TEXT[id];
  const C = CITIES[id];
  return {
    id: `city.${id}`, start: 'main', stages: { main: {
      title: (c) => (c.vars.arrive ? `Arriving in ${C.name}` : `A day in ${C.name}`),
      text: (c) => (c.vars.arrive ? T.arrive : T.explore),
      art: (c) => pic(c, C.bg),
      options: [
        spotOption(T.landmark),
        spotOption(T.night),
        spotOption(T.special),
        {
          label: 'Follow a local devil rumour',
          show: (c) => c.s.age >= 12,
          hint: () => 'Finds a devil that haunts this city',
          run: (c) => {
            const key = localDevil(c, id);
            if (!key) return { text: `${T.rumour}\n\nYou follow it for a day and find nothing but a burned-out lair and a Bureau seal. Whatever lived there is gone.`, art: pic(c, C.bg, 'neutral') };
            c.s = ensureDevil(c.s, key, c.rng)[1];
            const k = kitOf(key);
            return {
              text: `${T.rumour}\n\nYou follow it, street by street, until you are sure: ${t(key)}${k ? `, a ${['', 'lesser', 'greater', 'dread', 'calamity', 'primal'][k.tier]} devil,` : ''} lives here.`,
              art: { bg: C.bg, devil: key, pose: 'hidden', actors: [{ id: 'player', mood: 'scared' }] },
              chain: { scenario: 'sighting', vars: { devil: key } },
            };
          },
        },
        {
          label: 'Just walk and take it all in',
          run: (c) => {
            gain(c, { stats: { sanity: 3 } });
            return { text: `You walk all day with no plan. ${C.blurb}`, art: pic(c, C.bg, 'happy') };
          },
        },
      ],
    } },
  };
}

register(...(Object.keys(CITIES) as CityId[]).map(cityScene));
void ({} as Spot | undefined);
