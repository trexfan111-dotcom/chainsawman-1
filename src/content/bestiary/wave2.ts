import { city } from './define';

const T = city('tokyo');
const Y = city('yokohama');
const G = city('nagoya');
const K = city('kyoto');
const O = city('osaka');
const S = city('sapporo');
const N = city('sendai');
const F = city('fukuoka');
const A = city('naha');

/** Second wave: more devils for every city, weighted toward the smaller ones. */
export const WAVE2 = [
  // ---------------- Tokyo ----------------
  T('cockroach_t', 'Infestation', 1, 'swarm', 35, 'cheerful', 'apartment', 'a shifting brown mass that pours out of walls and forms a grinning face', 'it fills apartments until the people inside cannot breathe',
    ['Overrun', 'Thousands of crawling things pour over your enemy and do not stop.'], ['Unkillable', 'You are as hard to kill as what it is made of. You heal every year.', 'regen']),
  T('scandal', 'Scandal', 1, 'floating', 300, 'cruel', 'office', 'a swirl of newspaper pages and camera flashes with a mouth of headlines', 'it ruins people in a single morning',
    ['Exposé', 'Every secret your enemy has is suddenly screaming from every screen. It falters.'], ['Spin', 'Fear of exposure weakens everything that faces you.', 'dread']),
  T('lonely_death', 'Lonely Death', 2, 'humanoid', 220, 'shy', 'apartment', 'an old man sitting perfectly still in front of a television that only shows static', 'it sits with people who die alone and are not found for months',
    ['Forgotten', 'Your enemy is suddenly utterly alone. Nothing comes to help it, ever.'], ['Patience', 'You have learned to wait. Fear barely touches you.', 'calm']),
  T('gas_leak', 'Gas Leak', 2, 'floating', 60, 'calm', 'apartment', 'a faint shimmer in the air that smells of sweet rot', 'it waits in kitchens for someone to light a match',
    ['Spark', 'The air around your enemy goes up in one roaring blue breath.'], ['Thin Air', 'You smell danger long before it reaches you.', 'sense']),
  T('elevator_fall', 'Cable Snap', 2, 'object', 0, 'violent', 'office', 'a broken steel cable whipping through a lift shaft like a snake', 'it snaps when the car is full',
    ['Free Fall', 'The floor drops out from under your enemy. Twenty storeys later, it stops.'], ['Safety Brake', 'Death grabs at you and misses, once in a long while.', 'deathward']),
  T('pandemic_t', 'Pandemic', 3, 'blob', 100, 'cold', 'hospital', 'a mass of grey particles that breathes in time with a whole city', 'it moves from hand to hand until the hospitals overflow',
    ['Outbreak', 'Your enemy coughs once. Then it does not stop.'], ['Immunity', 'Your body fights off everything. You heal every year.', 'regen']),
  // ---------------- Yokohama ----------------
  Y('anchor', 'Anchor', 1, 'object', 210, 'cold', 'harbor', 'a rusted ship\'s anchor dragging a chain of drowned men behind it', 'it hooks swimmers and pulls them down',
    ['Drag Down', 'An anchor slams down on your enemy and drags it into the earth as if it were sea.'], ['Steady', 'Nothing knocks you off your feet any more.', 'armor']),
  Y('seasick', 'Seasickness', 1, 'blob', 120, 'cheerful', 'harbor', 'a green, sloshing figure that sways like a ship in a storm', 'it makes sailors so sick they throw themselves overboard',
    ['Roll', 'The ground pitches under your enemy like a deck in a typhoon. It cannot stand.'], ['Sea Legs', 'Chaos does not rattle you.', 'calm']),
  Y('shipwreck', 'Shipwreck', 2, 'object', 30, 'violent', 'beach', 'a broken hull dragging itself up the beach on splintered ribs', 'it wrecks boats that pass too close',
    ['Splinter', 'A ship\'s hull breaks over your enemy in a storm of splinters.'], ['Salvage', 'Wreckage turns up things worth selling. Money every year.', 'income']),
  Y('pier_ghost', 'Pier Jumper', 2, 'humanoid', 200, 'shy', 'harbor', 'a soaked young man standing at the end of the pier, always about to step off', 'he asks people to jump with him',
    ['Step Off', 'Your enemy finds itself at the edge of a pier that was not there, and falls.'], ['Second Chance', 'You were pulled back once. Death misses you, once in a long while.', 'deathward']),
  // ---------------- Nagoya ----------------
  G('chainfall', 'Scaffold', 1, 'object', 40, 'reckless', 'ruins', 'a construction scaffold that walks on its poles, bolts rattling', 'it collapses onto workers below',
    ['Collapse', 'Steel poles and planks come crashing down on your enemy.'], ['Hard Hat', 'Your skull is thick and your bones are braced.', 'armor']),
  G('mountain_god', 'Mountain Wrath', 3, 'beast', 110, 'cold', 'snow', 'a great white deer with antlers like dead trees and eyes like holes', 'it punishes anyone who cuts its forest',
    ['Wrath', 'The whole mountain turns on your enemy: rocks, roots, wind, all at once.'], ['Old Blessing', 'The forest blesses you. Strength, the day you sign.', 'gift', 'strength']),
  G('ronin', 'Masterless Samurai', 2, 'humanoid', 230, 'cold', 'castle', 'a ragged samurai with a broken sword and no shadow', 'he challenges travellers to duels and has never lost',
    ['Duel', 'One cut, perfect and silent. Your enemy does not see it coming.'], ['Swordsmanship', 'His skill is yours.', 'gift', 'strength']),
  G('toxic_river', 'Poisoned River', 2, 'serpent', 80, 'cruel', 'river', 'a river running a sickly yellow, with a long shape moving under the foam', 'it poisoned a town once and wants to again',
    ['Toxic Flood', 'Yellow water surges over your enemy and burns everything it touches.'], ['Tolerance', 'Poison does nothing to you. You heal every year.', 'regen']),
  // ---------------- Kyoto ----------------
  K('rokurokubi', 'Long Neck', 1, 'humanoid', 300, 'cheerful', 'home', 'a lovely woman whose neck stretches across the room while she sleeps', 'she drinks the lamp oil and the breath of the people sleeping nearby',
    ['Coil', 'A neck as long as a corridor wraps your enemy and squeezes.'], ['Night Watch', 'Something watches the room while you sleep.', 'sense']),
  K('umbrella_yokai', 'Old Umbrella', 1, 'object', 260, 'reckless', 'street_rain', 'a hundred-year-old paper umbrella hopping on one leg, with one eye and a long tongue', 'it licks the faces of people walking home in the rain',
    ['Canopy', 'A storm of paper umbrellas spins out of nowhere and slashes your enemy.'], ['Shelter', 'Rain and danger alike miss you.', 'sense']),
  K('curse_doll', 'Straw Doll', 2, 'object', 40, 'cruel', 'shrine', 'a straw doll nailed to a shrine tree, wearing someone\'s hair', 'whoever it is made of starts to fall apart',
    ['Nail', 'A nail drives into a straw doll, and your enemy screams as if it was driven into it.'], ['Hex', 'Devils feel a nail waiting for them when they face you.', 'dread']),
  K('ox_cart', 'Ox Cart', 3, 'object', 0, 'cold', 'street_night', 'a nobleman\'s ox-cart with a giant weeping face where the front should be', 'it rolls through the old capital at night collecting the souls of the proud',
    ['Procession', 'The cart rolls over your enemy, and takes something with it as it passes.'], ['Old Court', 'The old capital\'s ghosts serve you.', 'allies']),
  // ---------------- Osaka ----------------
  O('neon_tiger', 'Neon Tiger', 1, 'beast', 45, 'bold', 'street_night', 'a tiger made of flickering orange tubes, buzzing as it prowls', 'it chases drunk fans after the baseball',
    ['Pounce', 'A tiger of light leaps from a sign and burns into your enemy.'], ['Big Cat', 'Its strength is yours from the day you sign.', 'gift', 'strength']),
  O('fraud', 'Fraud', 2, 'humanoid', 280, 'cunning', 'office', 'a man in a perfect suit whose face changes every time you look away', 'it takes everything, and leaves you thanking it',
    ['Con', 'Your enemy suddenly believes it has already lost, and stops fighting.'], ['Silver Tongue', 'Money finds you every year.', 'income']),
  O('octopus_street', 'Street Food Revenge', 1, 'beast', 340, 'violent', 'ramen', 'a furious octopus the size of a car with burns on every arm', 'it hunts the stalls that cooked its children',
    ['Eight Arms', 'Eight huge arms seize your enemy and pull in eight directions.'], ['Grip', 'Things help you hold on in a fight.', 'allies']),
  O('debt_collector', 'Bad Debt', 3, 'humanoid', 0, 'violent', 'alley', 'a towering enforcer with a baseball bat made of compound interest', 'it breaks a bone for every missed payment',
    ['Collection Day', 'Everything your enemy owes is collected at once, in bones.'], ['Paid Up', 'The interest flows your way. Money every year.', 'income']),
  // ---------------- Sapporo ----------------
  S('yuki_onna', 'Snow Woman', 2, 'humanoid', 200, 'cold', 'snow', 'a pale woman in white with frost for breath, beautiful and utterly cold', 'she breathes on lost travellers and they fall asleep forever',
    ['Frost Breath', 'A breath of white frost, and your enemy freezes solid where it stands.'], ['Cold Heart', 'Fear cannot get through the ice in you.', 'calm']),
  S('ice_fisher', 'Ice Hole', 1, 'blob', 205, 'shy', 'snow', 'a fishing hole in a frozen lake with a hand reaching up through it', 'it pulls ice fishermen down',
    ['Under the Ice', 'The ground under your enemy becomes thin ice, then black water.'], ['Patient Fisher', 'You always catch what you hunt.', 'tracking']),
  S('wolf_ghost', 'Ezo Wolf', 2, 'beast', 210, 'loyal', 'snow', 'a grey wolf that died out a century ago, running beside cars on empty roads', 'it leads travellers home, or away from it',
    ['Last Pack', 'Ghost wolves come out of the snow and pull your enemy down.'], ['Packmate', 'The last wolves of Hokkaido run with you.', 'allies']),
  S('cabin_fever', 'Cabin Fever', 2, 'humanoid', 30, 'violent', 'apartment', 'a man snowed in for one winter too many, axe in hand, laughing', 'it visits families trapped indoors by the snow',
    ['Snap', 'Your enemy turns on itself in a frenzy.'], ['Endure', 'You have survived the long dark. Fights barely shake you.', 'calm']),
  S('glacier', 'Glacier', 3, 'beast', 195, 'calm', 'snow', 'a blue-white mountain of ice that moves a centimetre a day, and then all at once', 'it grinds villages under over centuries',
    ['Grind', 'A wall of ancient ice slides over your enemy and crushes it slowly, then quickly.'], ['Permafrost', 'Your body is as dense as old ice.', 'armor']),
  S('polar_night', 'Polar Night', 3, 'floating', 240, 'cold', 'snow', 'a darkness at noon, hanging over the city like a lid', 'when it comes, the sun does not rise for weeks',
    ['Long Night', 'Night falls on your enemy alone. In the cold dark, it weakens and freezes.'], ['Night-born', 'You hunt in the dark like nothing else can.', 'tracking']),
  S('blizzard_bear', 'Man-Eater', 4, 'beast', 20, 'violent', 'snow', 'a bear of terrible size with human hair in its teeth, wandering into villages at night', 'it remembers the taste of a whole village from a hundred years ago',
    ['Massacre', 'A bear the size of a house erupts through a wall and tears your enemy apart.'], ['Apex', 'Everything that faces you knows it is prey.', 'dread']),
  // ---------------- Sendai ----------------
  N('cicada_summer', 'Summer Heat', 1, 'insect', 50, 'reckless', 'park', 'a cicada as large as a dog, screaming so loud the air shimmers', 'its noise drives people mad in the hottest weeks',
    ['Drone', 'A scream of a million cicadas rattles your enemy\'s skull until it cracks.'], ['Summer Sound', 'You hear everything coming.', 'sense']),
  N('cedar', 'Cedar Forest', 1, 'humanoid', 110, 'calm', 'shrine', 'a giant figure of cedar bark and moss, breathing pollen in clouds', 'it makes hikers wander in circles until they sleep under it',
    ['Pollen Storm', 'A golden cloud fills your enemy\'s lungs and eyes.'], ['Rooted', 'You stand like an old tree.', 'armor']),
  N('lost_hiker', 'Lost on the Mountain', 2, 'humanoid', 90, 'shy', 'snow', 'a hiker in an old orange jacket, waving for help from a ridge no one can reach', 'everyone who goes to help him gets lost too',
    ['Wrong Way', 'Your enemy loses all sense of direction and walks off a cliff.'], ['Trail Sense', 'You never lose the trail.', 'tracking']),
  N('crow_tengu', 'Crow Tengu', 2, 'bird', 0, 'bold', 'shrine', 'a crow-headed mountain monk with a staff and wings like black banners', 'it tests mountain pilgrims and kills the weak ones',
    ['Wind Staff', 'A gale from its staff lifts your enemy and dashes it on the rocks.'], ['Ascetic', 'Mountain training. Tougher from the day you sign.', 'gift', 'resolve']),
  N('liquefaction', 'Liquefaction', 3, 'blob', 35, 'cold', 'ruins', 'a street turning to grey soup, with buildings slowly tilting into it', 'during quakes it turns solid ground into quicksand',
    ['Sink', 'The ground under your enemy turns to liquid and swallows it.'], ['Solid Ground', 'You always find firm footing. Death misses you, once in a long while.', 'deathward']),
  N('volcano_zao', 'Crater Lake', 3, 'blob', 150, 'calm', 'snow', 'an emerald lake in a crater, steaming, with an eye at the bottom', 'it boils the hikers who swim in it',
    ['Acid Steam', 'A cloud of scalding acid steam swallows your enemy.'], ['Hot Spring', 'Heat heals you every year.', 'regen']),
  // ---------------- Fukuoka ----------------
  F('fugu', 'Pufferfish', 1, 'beast', 50, 'cheerful', 'ramen', 'a pufferfish as big as a car, spines out, grinning', 'it sneaks into the wrong cut of sashimi',
    ['Tetrodotoxin', 'A single spine, and your enemy\'s body stops obeying it.'], ['Spines', 'Anything that strikes you gets hurt too.', 'armor']),
  F('coal_dust', 'Black Lung', 2, 'floating', 30, 'cold', 'ruins', 'a cloud of coal dust shaped like a coughing miner', 'it settles in the lungs of everyone in the old mining towns',
    ['Black Breath', 'Coal dust fills your enemy\'s lungs until it chokes on darkness.'], ['Miner\'s Pay', 'The old mines still pay out to you, every year.', 'income']),
  F('strait', 'Strait Current', 2, 'serpent', 200, 'reckless', 'beach', 'a sea serpent made of the fast cold current between the islands', 'it drags small boats out to sea',
    ['Current', 'A rush of cold sea water drags your enemy away and smashes it against rocks.'], ['Navigator', 'You always find what you hunt.', 'tracking']),
  F('samurai_sea', 'Drowned Clan', 3, 'humanoid', 0, 'violent', 'beach', 'a whole clan of drowned samurai, faces like crabs, rising out of the strait', 'they fight a battle every night that they lost eight hundred years ago',
    ['Last Charge', 'A drowned army charges out of the sea and cuts down your enemy.'], ['Honour Guard', 'Drowned samurai fight beside you.', 'allies']),
  F('pyroclastic', 'Pyroclastic Flow', 4, 'floating', 20, 'violent', 'burning', 'a grey wall of burning ash rolling down a mountain faster than a train', 'it buries towns before anyone can run',
    ['Ash Flood', 'A burning cloud of ash and stone rolls over your enemy at three hundred kilometres an hour.'], ['Volcanic Heart', 'Devils feel the mountain burning in you.', 'dread']),
  // ---------------- Naha ----------------
  A('mabui', 'Soul Loss', 1, 'floating', 180, 'shy', 'beach', 'a faint copy of a person, drifting along the shore, looking for its body', 'it knocks people\'s souls out of them with a single fright',
    ['Fright', 'Your enemy\'s soul jumps out of its body. The body forgets how to fight.'], ['Anchored', 'Your soul is held tight. Fear slides off.', 'calm']),
  A('mongoose', 'Mongoose', 1, 'beast', 35, 'violent', 'park', 'a mongoose as big as a dog with snake-blood on its teeth', 'it was brought to kill snakes and decided to kill everything',
    ['Snake Killer', 'Something small and very fast tears into your enemy\'s throat.'], ['Quick', 'Speed is yours from the day you sign.', 'gift', 'strength']),
  A('sea_snake', 'Sea Krait', 2, 'serpent', 200, 'calm', 'beach', 'a black and white banded sea snake longer than a fishing boat', 'its venom is ten times stronger than a cobra\'s',
    ['Banded Bite', 'One bite. Your enemy\'s muscles lock, and it drowns on land.'], ['Cold Calm', 'Nothing hurries you. Nothing frightens you.', 'calm']),
  A('kamaitachi', 'Sickle Wind', 2, 'beast', 120, 'reckless', 'street_rain', 'three weasels riding the wind, with sickles for claws', 'they cut people on windy days without them feeling it',
    ['Whirlwind Cuts', 'A gust of wind, and a hundred cuts open on your enemy at once.'], ['Healing Third', 'The third weasel always heals the cut. You heal every year.', 'regen']),
  A('cave_ghosts', 'The Caves', 3, 'humanoid', 260, 'kind', 'ruins', 'hundreds of quiet people sitting in the dark of a limestone cave, holding hands', 'they wait for someone to finally bring them out',
    ['Never Again', 'The cave\'s dead rise and hold your enemy down in the dark forever.'], ['Remembered Dead', 'The ones from the caves walk beside you.', 'allies']),
  A('red_tide', 'Red Tide', 3, 'blob', 0, 'cold', 'beach', 'the sea turning blood red for miles, with dead fish floating on it', 'it poisons the reef and the people who eat from it',
    ['Bloom', 'A red tide washes over your enemy and poisons it to the core.'], ['Algae Bloom', 'Devils weaken in the poisoned water around you.', 'dread']),
  A('super_typhoon', 'Super Typhoon', 4, 'floating', 195, 'reckless', 'street_rain', 'a spiral of black cloud as wide as the whole island chain, with a sleepy eye at its centre', 'it sits on the islands for days and tears off every roof',
    ['Category Five', 'Winds of three hundred kilometres an hour, all on your enemy alone.'], ['Eye', 'You are the calm centre of every storm.', 'calm']),
];
