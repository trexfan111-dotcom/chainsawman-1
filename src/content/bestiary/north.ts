import { city } from './define';

const S = city('sapporo');
const N = city('sendai');

/** Sapporo (Hokkaido): snow, ice, wilderness, bears and endless winter nights. */
export const SAPPORO = [
  S('frostbite', 'Frostbite', 1, 'humanoid', 200, 'cold', 'snow', 'a pale child with blue fingers who wants to hold your hand', 'everyone it holds loses the hand',
    ['Black Fingers', 'Your enemy\'s limbs freeze solid and snap off.'],
    ['Numb', 'Cold has numbed your fear. Fights shake your mind far less.', 'calm']),
  S('crow_snow', 'Snow Crow', 1, 'bird', 210, 'cunning', 'snow', 'a white crow whose feathers are icicles', 'it pecks out the eyes of people lost in snowstorms',
    ['Icicle Rain', 'Icicles rain down on your enemy like a thousand knives.'],
    ['White Eyes', 'You see through any storm to your prey.', 'tracking']),
  S('thin_ice', 'Thin Ice', 1, 'blob', 195, 'shy', 'river', 'a frozen lake with a face pressed up against the underside of the ice', 'it cracks under children who skate too far out',
    ['Crack', 'The ground under your enemy turns to ice, then breaks, then swallows it.'],
    ['Light Step', 'You hear the crack before the trap closes.', 'sense']),
  S('fox_hokkaido', 'Snow Fox', 1, 'beast', 30, 'cheerful', 'snow', 'a red fox with nine tails made of falling snow', 'it leads travellers off the road and into drifts',
    ['Snow Blind', 'A whirl of snow and tails, and your enemy cannot see anything, and something bites it.'],
    ['Warm Coat', 'Small comforts find you: money for heating, every year.', 'income']),
  S('brown_bear', 'Brown Bear', 2, 'beast', 25, 'violent', 'snow', 'a brown bear three metres tall with a hunter\'s rifle still stuck in its side', 'it has killed every hunter sent after it for forty years',
    ['Rend', 'A brown bear rears up out of the snow and tears your enemy open.'],
    ['Hibernation', 'Long winter sleeps heal you every year.', 'regen']),
  S('whiteout', 'Whiteout', 2, 'floating', 210, 'cold', 'snow', 'a storm of snow with a shape inside it, always just out of sight', 'drivers caught in it are found frozen in their cars, smiling',
    ['Blizzard', 'Snow comes down so thick your enemy cannot see its own hands, and the cold gets in.'],
    ['Storm Shroud', 'Ambushes cannot find you in your own white weather.', 'sense']),
  S('avalanche', 'Avalanche', 3, 'beast', 215, 'violent', 'snow', 'a mountain of snow that rears up and runs downhill on purpose', 'it buries ski resorts whole',
    ['Bury', 'A mountainside of snow comes down on your enemy and packs it solid.'],
    ['Snowbound', 'Your body is dense and heavy as packed snow.', 'armor']),
  S('hunger_winter', 'Winter Hunger', 3, 'humanoid', 40, 'cruel', 'snow', 'a starving pioneer in a rotting coat, carrying a knife and a cooking pot', 'it remembers what people ate in the worst winters, and wants more',
    ['Starving Winter', 'Your enemy is suddenly cold and starving and its body begins to eat itself.'],
    ['Survivor', 'You survived when others did not. Death passes you, once in a long while.', 'deathward']),
  S('drift_ice', 'Drift Ice', 4, 'blob', 205, 'calm', 'beach', 'a whole sea of ice floes moving together like one living thing', 'it comes south every winter and grinds ships to splinters',
    ['Pack Ice', 'Ice floes slam together from every side and crush your enemy between them.'],
    ['Glacier', 'Devils feel the cold of the northern sea when they face you.', 'dread']),
];

/** Sendai (Tohoku): the coast, earthquakes, the sea's memory, mountains and old festivals. */
export const SENDAI = [
  N('date_ghost', 'Samurai Ghost', 1, 'humanoid', 220, 'loyal', 'shrine', 'a one-eyed armoured warrior with a crescent moon on his helmet, faded like old ink', 'it still patrols the castle grounds looking for traitors',
    ['Crescent Cut', 'A ghostly blade cuts the air in a crescent and your enemy falls in two.'],
    ['Retainer', 'A samurai ghost walks at your side and fights for you.', 'allies']),
  N('kokeshi', 'Kokeshi', 1, 'object', 20, 'shy', 'home', 'a wooden doll with a painted smile that is never in the same room you left it', 'it watches children sleep and takes the ones who wake up',
    ['Painted Eyes', 'A hundred wooden dolls turn to stare at your enemy, and it cannot move.'],
    ['Watched Over', 'Something always watches your back.', 'sense']),
  N('rice_blight', 'Blight', 1, 'blob', 60, 'cold', 'park', 'a brown rot shaped like a farmer, spreading through the rice fields', 'it kills crops and then the families who depended on them',
    ['Rot', 'Your enemy withers like a blighted crop.'],
    ['Harvest Luck', 'Your fields always come in. Money every year.', 'income']),
  N('aftershock', 'Aftershock', 2, 'beast', 30, 'reckless', 'ruins', 'a cracked figure that shakes so hard it blurs', 'it comes after every quake to finish what was left standing',
    ['Second Wave', 'The ground jolts twice, hard, and everything around your enemy falls on it.'],
    ['Braced', 'You are always ready for the next hit.', 'armor']),
  N('missing_sea', 'Taken by the Sea', 2, 'humanoid', 200, 'kind', 'beach', 'a crowd of soaked people standing at the waterline, looking inland at their old homes', 'they knock on doors of houses that are not there any more',
    ['Undertow of Memory', 'The drowned come out of the sea and hold your enemy under, gently, forever.'],
    ['Remembered', 'The ones the sea took walk with you. They fight for you.', 'allies']),
  N('mountain_witch', 'Mountain Witch', 2, 'humanoid', 100, 'cruel', 'shrine', 'an old woman with a mouth on top of her head under her hair', 'she offers lost travellers a bed and a meal, and eats them in the night',
    ['Hidden Mouth', 'Her hair parts, and the mouth on top of her head bites.'],
    ['Witch\'s Pot', 'You heal from anything with her old remedies, every year.', 'regen']),
  N('reactor', 'Meltdown', 3, 'floating', 90, 'cold', 'ruins', 'a glowing green core floating over a dead town, humming', 'it poisons the land for generations',
    ['Radiation', 'An invisible burn sweeps over your enemy and its body falls apart from the inside.'],
    ['Half-Life', 'Devils fear the invisible poison you carry.', 'dread']),
  N('tidal', 'Tidal Wave', 4, 'blob', 210, 'cold', 'beach', 'a black wall of sea water with a city\'s worth of wreckage inside it', 'the coast remembers it every single day',
    ['Wave', 'The sea pulls back. Then it comes in, all of it, on your enemy alone.'],
    ['High Ground', 'You always find the high ground. Death misses you, once in a long while.', 'deathward']),
];
