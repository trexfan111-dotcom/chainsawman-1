import { city } from './define';

const F = city('fukuoka');
const O = city('naha');

/** Fukuoka (Kyushu): volcanoes, yatai stalls, old castles, mines, and the strait to the mainland. */
export const FUKUOKA = [
  F('yatai', 'Night Stall', 1, 'humanoid', 30, 'cheerful', 'ramen', 'a cheerful ramen cook whose stall moves to a different street every night', 'customers who eat the last bowl never leave the stall',
    ['Boiling Broth', 'A tidal wave of boiling pork broth crashes over your enemy.'],
    ['Good Food', 'A warm meal every night: you heal a little every year.', 'regen']),
  F('mine', 'Mine Collapse', 1, 'humanoid', 30, 'calm', 'ruins', 'a miner black with coal dust, his lamp still lit, his face caved in', 'it calls people down abandoned shafts',
    ['Cave-In', 'The roof above your enemy gives way, tonnes of rock at once.'],
    ['Dark Sight', 'You see in the dark like a miner\'s lamp.', 'tracking']),
  F('ash', 'Ashfall', 1, 'floating', 20, 'cold', 'street_day', 'a grey snowfall that never melts, shaped like a hunched figure', 'it settles into lungs and stays',
    ['Ash Cloud', 'Grey ash fills your enemy\'s lungs and eyes.'],
    ['Grey Veil', 'You move unseen in your own falling ash.', 'sense']),
  F('kappa', 'River Imp', 1, 'humanoid', 100, 'cunning', 'river', 'a green creature with a beak and a plate of water on its head', 'it drowns swimmers and steals something from inside them',
    ['Sumo Throw', 'It grabs your enemy, throws it, and holds it under the river until it stops.'],
    ['Wrestler', 'It wrestled you and lost, and you are stronger for it.', 'gift', 'strength']),
  F('pirate', 'Pirate', 2, 'humanoid', 0, 'bold', 'beach', 'a pirate captain from five hundred years ago, his flag a burning ship', 'it raids the coast every few years and takes people across the strait',
    ['Boarding Party', 'Pirates pour over the side of a ship that was not there and cut down your enemy.'],
    ['Plunder', 'Treasure finds you. Money every year.', 'income']),
  F('hot_spring', 'Boiling Spring', 2, 'blob', 10, 'calm', 'onsen', 'a bubbling red hot spring with a smile on its surface', 'bathers who go in at night come out cooked',
    ['Scald', 'A geyser of boiling mud bursts under your enemy.'],
    ['Restoring Waters', 'Hot water heals you every year.', 'regen']),
  F('invasion', 'Invasion', 3, 'humanoid', 0, 'ambitious', 'beach', 'an endless fleet of ghost ships, each one full of soldiers from a war seven hundred years ago', 'twice it tried to land on this coast and twice the wind turned it back',
    ['Armada', 'A thousand ghost soldiers land on your enemy at once.'],
    ['Divine Wind', 'A wind rises in your defence. Death turns back once in a long while.', 'deathward']),
  F('volcano', 'Volcano', 4, 'beast', 15, 'violent', 'burning', 'a mountain that walks, glowing cracks running down its sides, smoke for breath', 'when it wakes, it buries cities',
    ['Eruption', 'The ground splits. Lava, rocks and burning ash, all of it on your enemy.'],
    ['Magma Core', 'Heat inside you burns away wounds every year.', 'regen']),
];

/** Naha (Okinawa): warm seas, coral, typhoons, caves, old kings and older guardians. */
export const NAHA = [
  O('habu', 'Habu Viper', 1, 'serpent', 90, 'cruel', 'park', 'a pit viper as long as a bus with bands like old bloodstains', 'it hides in stone walls and sugar cane',
    ['Strike', 'A viper lunges from your shadow and its venom dissolves your enemy\'s flesh.'],
    ['Heat Pit', 'You sense body heat in the dark.', 'tracking']),
  O('coral', 'Coral', 1, 'blob', 340, 'calm', 'beach', 'a reef that has grown up out of the water into the shape of a woman', 'it cuts swimmers into ribbons',
    ['Coral Cut', 'Razor coral erupts from the ground around your enemy.'],
    ['Reef Skin', 'Your skin grows a fine, sharp layer of coral.', 'armor']),
  O('shisa', 'Guardian Lion', 1, 'beast', 40, 'loyal', 'shrine', 'a stone lion-dog from a rooftop, awake and growling', 'it attacks anyone it decides is evil, and its judgement is not always good',
    ['Guardian Bite', 'Stone lions leap from the rooftops and bite down.'],
    ['Rooftop Guard', 'Stone guardians fight beside you.', 'allies']),
  O('kijimuna', 'Banyan Sprite', 1, 'humanoid', 10, 'cheerful', 'park', 'a small red-haired spirit living in a banyan tree, laughing', 'it plays pranks that get people drowned',
    ['Prank', 'Your enemy trips, stumbles, falls off something high. It laughs.'],
    ['Fisherman\'s Luck', 'It brings you fish and money every year.', 'income']),
  O('cave', 'Cave', 2, 'blob', 260, 'cold', 'ruins', 'a dark mouth in a limestone cliff that breathes cold air in and out', 'people who hid in it once never came out',
    ['Dark Mouth', 'The ground opens into a cave around your enemy and the cave closes.'],
    ['Shelter', 'You always find somewhere to hide. Ambushes miss you.', 'sense']),
  O('box_jelly', 'Box Jellyfish', 2, 'floating', 190, 'cold', 'beach', 'a jellyfish you can barely see, with tentacles three metres long', 'one brush stops a heart',
    ['Heart Stopper', 'Invisible tentacles brush your enemy once, and its heart stops.'],
    ['Transparent', 'Enemies feel something invisible about to touch them.', 'dread']),
  O('shark_reef', 'Reef Shark', 2, 'beast', 200, 'reckless', 'beach', 'a pale reef shark with dozens of rows of teeth and a human\'s eyes', 'it circles snorkellers for hours before it bites',
    ['Frenzy', 'Sharks erupt out of the ground and tear into your enemy in a frenzy.'],
    ['Blood Sense', 'You can smell blood across a city.', 'tracking']),
  O('typhoon_season', 'Typhoon Season', 3, 'floating', 195, 'reckless', 'street_rain', 'a spiral of black cloud with a sleepy face in the middle, rolling slowly toward the islands', 'it parks over the islands for days and grinds them down',
    ['Gale', 'A storm wall tears through your enemy and throws it into the sea.'],
    ['Weathered', 'You have survived worse. Fights barely shake you.', 'calm']),
  O('war_memory', 'Last Battle', 4, 'humanoid', 0, 'cold', 'ruins', 'an endless line of soldiers and civilians walking toward the cliffs at the end of the island', 'the island remembers its worst spring, and so does it',
    ['Iron Storm', 'Shells fall from a sky eighty years old, all on your enemy.'],
    ['Never Again', 'Devils feel the weight of a whole island\'s grief when they face you.', 'dread']),
];
