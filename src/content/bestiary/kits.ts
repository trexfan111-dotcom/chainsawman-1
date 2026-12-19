/**
 * Ability kits for the hand-written devils (originals and canon). Data-driven devils
 * carry their kits in their own entries.
 */
import { registerKits, type Home, type Kit } from '../../core/bestiary';
import { NEW_CANON } from '../../story/devils/canonAll';

const K = (tier: Kit['tier'], home: Home, attack: Kit['attack'], passive: Kit['passive']) => ({ tier, home, attack, passive });

registerKits({
  // ---------------- canon (hand-built) ----------------
  'fear.fox': K(2, 'roaming', ['Summoned Jaws', 'You call it by name, and a fox head as big as a house bursts out of the ground and swallows your enemy in one bite.'], ['Foxfire', 'The Fox scents prey for you. Your hunts find their mark.', 'tracking']),
  'fear.ghost': K(2, 'roaming', ['Unseen Hands', 'Invisible hands close round your enemy\'s throat and squeeze, and nothing it does can touch them.'], ['Haunting', 'Something unseen watches over you. Ambushes find you ready.', 'sense']),
  'fear.angel': K(3, 'roaming', ['Borrowed Years', 'Weapons made of stolen lifespan appear in your hands: a spear, a halberd, a blade. Each one cuts a year from whatever it touches.'], ['Halo', 'Its touch drains life from what you defeat, and gives it to you.', 'lifesteal']),
  'fear.future': K(3, 'roaming', ['Foresight', 'For ten seconds you see every move your enemy will make, and you are already there when it makes them.'], ['The Future Is Bright', 'You see danger coming. Nothing surprises you.', 'sense']),
  'fear.curse': K(3, 'roaming', ['Three Nails', 'You drive nails into your enemy, one, two, three. On the third, the Curse Devil arrives and crushes it like an insect.'], ['The Curse', 'Devils feel the nails waiting for them when they face you.', 'dread']),
  'fear.famine': K(4, 'roaming', ['Starvation', 'Your enemy is suddenly starving, every cell of it, and it collapses, eating itself from the inside.'], ['Hunger\'s Hand', 'Want follows you, and everything you face is weaker for it.', 'dread']),
  'fear.gun': K(4, 'roaming', ['Bullet Rain', 'Ten thousand rounds from nowhere, in one second, from every direction, at one target.'], ['Firearm', 'Every enemy you face knows exactly what a gun can do. It weakens them.', 'dread']),
  'fear.war': K(4, 'roaming', ['Armament', 'Something you own becomes a weapon of war in your hands, and the more you loved it, the more terrible the weapon.'], ['Soldier', 'War makes you a soldier. Raw strength, the day you sign.', 'gift', 'strength']),
  'fear.chainsaw': K(4, 'roaming', ['Rev', 'Chainsaws tear out of your body and you fall on your enemy with a roar that every devil in Hell has nightmares about.'], ['The Heart', 'Blood and fuel: you heal from anything, every year.', 'regen']),
  'fear.control': K(4, 'roaming', ['Dominion', 'Your enemy kneels. Everything around it kneels. Then they tear it apart because you told them to.'], ['Leash', 'People and animals obey you and fight for you without question.', 'allies']),
  'fear.darkness': K(5, 'roaming', ['Primal Dark', 'The light goes out of the world. In the dark, things older than humanity take your enemy apart, slowly, while it screams.'], ['Night Without End', 'Every devil you face remembers the dark it was born from, and is afraid.', 'dread']),
  'fear.death': K(5, 'roaming', ['The End', 'Your enemy dies. There is no fight, no struggle, no cause. It was simply its time.'], ['Not Yet', 'Death does not take its own. It turns away from you, once in a while.', 'deathward']),

  // ---------------- originals ----------------
  'fear.hounds': K(1, 'tokyo', ['Pack Command', 'You whistle once. Every dog in the district answers: strays, guard dogs, pets dragging their leashes. They pour out of the alleys and tear into your enemy as one pack, with the Hound Devil at their head.'], ['The Pack', 'Dogs obey you. A few always run at your heels and throw themselves into every fight.', 'allies']),
  'fear.needles': K(1, 'tokyo', ['Syringe Storm', 'A hundred needles hang in the air around you, then fire. Each one empties something into your enemy: sedative, venom, air.'], ['Anaesthesia', 'Pain reaches you late and dull, and fights shake your mind far less.', 'calm']),
  'fear.vertigo': K(3, 'osaka', ['The Edge', 'The ground under your enemy tilts to ninety degrees, and it falls sideways into the sky, then hard into the nearest wall.'], ['Sure Footing', 'You never lose your balance, and enemies reel when they face you.', 'dread']),
  'fear.drowning': K(3, 'yokohama', ['Lungful', 'Your enemy\'s chest fills with black seawater from the inside. It drowns standing up, on dry land.'], ['Gills of the Drowned', 'Water heals you. Every year, your wounds wash clean.', 'regen']),
  'fear.mirror': K(3, 'kyoto', ['Reflection', 'Your enemy\'s reflection climbs out of every window and puddle nearby and attacks it with its own strength.'], ['Two Faces', 'Your reflection watches your back. Nothing sneaks up on you.', 'sense']),
  'fear.ember': K(3, 'osaka', ['Firestorm', 'The air around your enemy catches like dry paper. It burns from the outside in.'], ['Cinder Skin', 'Your skin is hot and hard as kiln brick.', 'armor']),
  'fear.plague': K(4, 'roaming', ['Pestilence', 'Your enemy rots: skin, muscle and bone, in seconds.'], ['Carrier', 'Every devil near you feels its own body begin to betray it.', 'dread']),
  'fear.tremor': K(4, 'sendai', ['Fault Line', 'You stamp once. The earth splits beneath your enemy and closes over it.'], ['Bedrock', 'Your bones are as dense as stone.', 'armor']),
  'fear.air_raid': K(4, 'nagoya', ['Carpet Bombing', 'A siren wails from nowhere. Then the sky drops a hundred bombs on one target.'], ['Siren', 'You hear danger coming long before it arrives.', 'sense']),
  'fear.grave': K(4, 'kyoto', ['Buried Alive', 'Earth swallows your enemy and packs itself tight, six feet deep, in an instant.'], ['Undertaker', 'Death has a hard time finding someone who has already been buried.', 'deathward']),
  'fear.blackout': K(4, 'tokyo', ['Lights Out', 'Every light in the city goes out. In the dark only you can see, and your enemy is blind and alone with you.'], ['Night Eyes', 'You see perfectly in the dark and hunt what cannot see you.', 'tracking']),

  // ---------------- new canon (spec-built) ----------------
  ...Object.fromEntries(NEW_CANON.map((c) => [c.key, K(c.tier, 'roaming', c.attack, c.passive)])),
});
