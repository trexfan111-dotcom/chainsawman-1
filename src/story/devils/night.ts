import type { DevilStory } from './types';

/** Night devils: last train, mirror, ember, plague. */
export const NIGHT_DEVILS: DevilStory[] = [
  {
    key: 'fear.last_train',
    epithet: 'Born from the fear of missing the last train home, and of catching the wrong one.',
    lair: 'subway',
    sighting: {
      text: 'You miss the last train. Then, at 1:13 a.m., another one pulls in. Its headlights are eyes and its doors are mouths. The passengers inside sit perfectly still, all facing the same way. The destination board reads HOME.',
      observe: ['Read the timetable on the wall', 'A handwritten line has been added: the 1:13 never stops at a station with a guard on duty.', 'The timetable lists your name as a passenger.'],
      flee: ['Walk home. All of it.', 'Two hours of walking. Your feet ache. You are alive.', 'You take a shortcut through the tunnel. The headlights find you.'],
      approach: ['Step aboard', 'The doors close. A conductor with no face punches your ticket. "Where to?" it asks. "Anywhere you like, for a price."', 'The doors slam on your shoulder as you pull back.'],
    },
    voice: {
      greet: 'The conductor tips its cap. Behind it, the train breathes. "I can get you anywhere on time, forever. Your ticket costs {price}."',
      accept: 'It punches a hole in your ticket. You feel the hole in your chest too. You will never be late again, and you will never be stopped.',
      haggleOk: 'You point out that it is a commuter train running at 1 a.m. and nobody else is buying. The conductor sighs and gives you the discounted fare.',
      haggleBad: '"Fare evasion," the conductor says, and the price doubles.',
      refuse: 'The doors close. The train pulls away with all of its passengers watching you.',
      sacrifice: 'You give it a name. The 1:13 has a new passenger tonight.',
    },
    hunt: [
      {
        bg: 'subway', pose: 'hidden',
        text: 'Forty people have boarded the 1:13 over the years. None got off. You wait on the empty platform at Morikawa Station. At 1:12, the rails begin to hum.',
        opts: [
          ['Bribe the station guard to leave', 'looks', 0, 'With no guard on duty, the train stops for you, just as the timetable said.', 'The guard refuses. The train passes without slowing.'],
          ['Lay a trap on the rails', 'smarts', 0, 'You chain a steel beam across the tracks. The train will have to stop.', 'The train goes straight through the beam.'],
          ['Board it head-on', 'resolve', 10, 'You step aboard. The doors close behind you. The hunt is on.', 'The stillness of the passengers rattles you before you start.'],
        ],
      },
      {
        bg: 'subway', pose: 'attack',
        text: 'The train accelerates into the dark. The passengers turn their heads all at once. They are hollow, and they get up and come for you down the swaying carriage.',
        opts: [
          ['Fight through the passengers', 'strength', 5, 'You smash through hollow bodies car by car toward the front.', 'They pile onto you.'],
          ['Climb onto the roof', 'resolve', 5, 'The wind rips at you as you crawl toward the headlights.', 'A tunnel sign nearly takes your head off.'],
          ['Pull the emergency stop and run', 'flee', 0, 'The train screeches to a stop. You pry the doors and escape into the tunnel.', 'You escape, but the sudden stop slams you into a pole.'],
        ],
      },
      {
        bg: 'subway', pose: 'attack',
        text: 'You reach the driver\'s cab. There is no driver, only a huge red heart pulsing in the controls, wired into every rail. The Last Train Devil shrieks its horn.',
        opts: [
          ['Rip the wires out', 'strength', 5, 'Sparks explode. The heart convulses.', 'The current hurls you back.'],
          ['Throw the train onto a dead-end track', 'smarts', 5, 'You yank the switch lever. The train screams toward the buffer.', 'You pick the wrong lever.'],
          ['Stab the heart and hold on', 'resolve', 10, 'You drive your blade in and ride it to the end.', 'The train bucks and throws you.'],
        ],
      },
    ],
    win: 'The train slams into the buffers and crumples like paper. Forty tickets flutter down the tunnel. The 1:13 never runs again.',
    loss: 'You take your seat with the others. The board reads HOME. You face forward, perfectly still.',
    ambush: 'You fall asleep on the train. When you wake, the carriage is empty and the windows show only black. A conductor with no face asks for your ticket.',
  },
  {
    key: 'fear.mirror',
    epithet: 'Born from the fear that your reflection is not really you.',
    lair: 'apartment',
    sighting: {
      text: 'Brushing your teeth, you stop. Your reflection does not. It keeps brushing, slowly, and smiles with too many teeth. Then it sets the brush down and presses its hand against the glass from the other side.',
      observe: ['Stay perfectly still', 'It mimics stillness badly; it is always a half-second late. That delay is its weakness.', 'You hold still. It does not. It taps the glass, and the glass cracks.'],
      flee: ['Cover every mirror in the apartment', 'You throw sheets over every mirror. You hear tapping for a week.', 'You cover them all but one, and you do not know which.'],
      approach: ['Put your hand against its hand', 'The glass is warm. Your reflection says, "I could be the better you. Let me show you how."', 'Your hand sinks into the glass. You yank it back, cut to the bone.'],
    },
    voice: {
      greet: 'Your reflection leans close to the glass. "I will be your second self: faster, prettier, smarter. Everything you could be. I only ask {price}."',
      accept: 'It reaches through the glass and shakes your hand. When you look in the mirror now, you look better than you remember.',
      haggleOk: 'You point out that without you it has nothing to reflect. It scowls, an expression you have never made, and lowers its price.',
      haggleBad: 'It mimics your haggling perfectly, word for word, and adds: "The price goes up."',
      refuse: 'It nods and copies your movements again. But it is always a little late now, and it is always watching.',
      sacrifice: 'You say a name. Your reflection smiles and steps out of the frame. Somewhere, someone looks into a mirror and sees you.',
    },
    hunt: [
      {
        bg: 'apartment', pose: 'hidden',
        text: 'The Sakamoto family moved out after their son started talking to the mirrors. Then the son disappeared. In the empty apartment, every mirror is still there, and every one is facing you.',
        opts: [
          ['Break every mirror but one', 'strength', 0, 'Glass rains down until only the hallway mirror remains. It has nowhere else to go.', 'You break one and seven more appear on the walls.'],
          ['Use the half-second delay', 'smarts', -5, 'You twitch, it twitches late. You know which mirror is wrong.', 'You cannot see the delay. Maybe there is none.'],
          ['Talk to it', 'looks', 5, 'It cannot resist an audience. It steps into the nearest mirror to admire you.', 'It mocks your voice until you cannot remember how you sound.'],
        ],
      },
      {
        bg: 'apartment', pose: 'attack',
        text: 'The Mirror Devil steps out of the glass wearing your face. It moves like you, fights like you, and knows every move you are about to make.',
        opts: [
          ['Do something you never would', 'smarts', 5, 'You fight sloppily and strangely. It has no idea what is coming.', 'It knows you better than you thought.'],
          ['Overpower it', 'strength', 5, 'You are the original. You are stronger. It staggers.', 'It is exactly as strong as you, and it does not get tired.'],
          ['Back out of the apartment', 'flee', 0, 'You slam the door. Your reflection in the peephole waves goodbye.', 'Shards of glass follow you out.'],
        ],
      },
      {
        bg: 'apartment', pose: 'attack',
        text: 'Cracked across the face, the Mirror Devil retreats into the last mirror. You see its heart: a red spot right where your own heart would be in a reflection.',
        opts: [
          ['Strike your own reflection\'s heart', 'resolve', 10, 'You punch your reflection square in the chest.', 'Hitting yourself is harder than it sounds.'],
          ['Shatter the frame', 'strength', 5, 'The frame splinters and the glass falls with it trapped inside.', 'The glass flexes like water.'],
          ['Turn the mirror toward another mirror', 'smarts', 5, 'Trapped between two mirrors, it reflects into infinity and tears itself apart.', 'It slips out of the angle.'],
        ],
      },
    ],
    win: 'Your reflection screams with your mouth and then just stands there, ordinary, copying you on time. In a bathtub upstairs, the Sakamoto boy wakes up confused, but alive.',
    loss: 'You wake up on the wrong side of the glass. Out there, you are brushing your teeth, and you smile with too many teeth.',
    ambush: 'You glance at a shop window and see yourself already turned toward you, already reaching through.',
  },
  {
    key: 'fear.ember',
    epithet: 'Born from the fear of fire spreading through a wooden city at night.',
    lair: 'burning',
    sighting: {
      text: 'The old wooden quarter glows orange at midnight. Something walks through the fire, a giant of coal and smoke with eyes like the open doors of a furnace. Wherever it steps, roofs catch.',
      observe: ['Watch it from the canal', 'It steps around the water every time. It cannot cross the canals.', 'Smoke fills your lungs as you watch.'],
      flee: ['Help evacuate the block', 'You carry a child out of a burning doorway. The devil does not notice you.', 'The smoke drives you back, coughing.'],
      approach: ['Walk toward the fire', 'The heat parts around you. A voice like crackling wood says, "Bold. Do you want to burn, or to never burn?"', 'Your eyebrows singe off before you even get close.'],
    },
    voice: {
      greet: 'Embers swirl into the shape of a face. "I will let you hold fire in your hands and feel only warmth. The kindling I ask for is {price}."',
      accept: 'It presses a burning coal into your palm. It does not hurt. It sinks into your skin and stays there, warm.',
      haggleOk: 'You threaten to call the fire brigade, all of them, and the rain. The Ember Devil gutters and lowers its price.',
      haggleBad: 'Your bargaining is fuel. It flares up. "Hotter," it says. "The price is hotter."',
      refuse: 'It exhales a cloud of sparks over your head. Your hair smells of smoke for a week.',
      sacrifice: 'You offer a name. Tomorrow\'s news will report a house fire. Only one person was inside.',
    },
    hunt: [
      {
        bg: 'burning', pose: 'hidden',
        text: 'Three districts have burned in three months. The Bureau tracks the fourth fire starting tonight in the Nishimura warehouses. You smell it before you see it.',
        opts: [
          ['Lead it toward the canals', 'smarts', -5, 'You draw it down an alley toward the water. It follows, burning.', 'It takes a different street.'],
          ['Soak yourself in water first', 'smarts', 0, 'Drenched, you walk into the heat and the steam hides you.', 'The water boils off in seconds.'],
          ['Charge in through the flames', 'resolve', 10, 'You burst through a burning wall and stand before it.', 'The heat is staggering.'],
        ],
      },
      {
        bg: 'burning', pose: 'attack',
        text: 'The Ember Devil roars and the whole warehouse goes up. Beams crash around you. It hurls fistfuls of burning coals.',
        opts: [
          ['Smash the water tower over it', 'strength', 5, 'The tank bursts. A flood of water hisses over the devil and it shrinks, screaming.', 'You cannot topple the tower.'],
          ['Dodge through the falling beams', 'strength', 0, 'You weave through the collapse and come out close.', 'A burning beam pins your leg.'],
          ['Escape through the loading dock', 'flee', 0, 'You crash out into the cold night air. Behind you, the warehouse collapses.', 'You escape with burns down one side.'],
        ],
      },
      {
        bg: 'burning', pose: 'attack',
        text: 'Steaming and diminished, the Ember Devil crouches in the ruins. At its core a red coal pulses like a heart. It is the hottest thing you have ever seen.',
        opts: [
          ['Plunge it into the canal', 'strength', 10, 'You wrestle the burning thing over the edge and into the water.', 'You cannot hold on to something that hot.'],
          ['Smother it under rubble', 'smarts', 5, 'You collapse the wall onto it and starve it of air.', 'It burns through the rubble.'],
          ['Grab the coal heart bare-handed', 'resolve', 10, 'Your hands scream, but you crush the coal.', 'You let go. Anyone would.'],
        ],
      },
    ],
    win: 'The coal heart goes black. The flames die across the district like candles being blown out. Rain starts to fall, and the city exhales smoke.',
    loss: 'The fire takes you. When the brigade arrives, they find only a shape in the ash where you stood.',
    ambush: 'The smell of smoke wakes you. Your apartment is orange. A face of embers is looking down at you from the ceiling.',
  },
  {
    key: 'fear.plague',
    epithet: 'Born from the fear of a sickness spreading faster than anyone can stop it.',
    lair: 'hospital',
    sighting: {
      text: 'The quarantine ward is sealed with tape and warnings. Through the glass you see it: a huge moth with a human face, wings dusted with grey spores. Every wingbeat makes the patients cough.',
      observe: ['Watch through a mask', 'Its spores die in sunlight. It only flies at night.', 'Your mask is not enough. You cough for a week.'],
      flee: ['Leave the hospital immediately', 'You burn your clothes outside and scrub until your skin is red. You do not get sick.', 'You make it outside, but you are already feverish.'],
      approach: ['Open the quarantine door', 'It looks up with its human face. "Afraid of catching something? I can make you immune, to everything."', 'A cloud of spores hits you in the face.'],
    },
    voice: {
      greet: 'The moth flexes its wings and the air turns grey. "No sickness will ever touch you again. No fever, no rot. In return I ask {price}."',
      accept: 'It breathes a cloud of spores into your face. You cough once, then feel stronger than you have in years.',
      haggleOk: 'You remind it that a plague with no living hosts dies too. It considers, wings twitching, and asks for less.',
      haggleBad: 'You cough while bargaining. "You are already mine," it purrs. "The price goes up."',
      refuse: 'It fans its wings at you. You get a cold that lasts all winter.',
      sacrifice: 'You speak a name. The moth flutters out the window toward a district where someone will be the first case.',
    },
    hunt: [
      {
        bg: 'hospital', pose: 'hidden',
        text: 'The Fukuda ward has been sealed for a month and the death count keeps rising. You suit up in a hazmat suit two sizes too big and step through the airlock.',
        opts: [
          ['Bring UV lamps', 'smarts', -5, 'You carry daylight into the dark. Spores sizzle as you advance.', 'The lamps shatter when the power flickers.'],
          ['Follow the coughing', 'resolve', 0, 'You follow the sound to the room where the coughing is loudest.', 'The coughing is everywhere. You get lost.'],
          ['Seal the vents first', 'strength', 5, 'You weld the vents shut. It cannot spread further.', 'The welding torch sets off the fire alarm.'],
        ],
      },
      {
        bg: 'hospital', pose: 'attack',
        text: 'The moth fills the corridor, wings beating up a storm of spores. Infected patients lurch out of their rooms, burning with fever.',
        opts: [
          ['Push through the patients gently', 'resolve', 5, 'You move them aside without harming them and reach the moth.', 'One of them tears your suit.'],
          ['Shoot flares into the spores', 'smarts', 5, 'The spores ignite in a flash. The moth shrieks, wings smoking.', 'The flares fizzle in the damp air.'],
          ['Retreat through the airlock', 'flee', 0, 'The doors seal behind you. You are alive and uninfected.', 'You get out, feverish.'],
        ],
      },
      {
        bg: 'hospital', pose: 'attack',
        text: 'Its wings are scorched and the Plague Devil crawls along the ceiling. Its human face is weeping. A red glow pulses in its swollen abdomen.',
        opts: [
          ['Pin its wings and strike the abdomen', 'strength', 5, 'You tear it from the ceiling and drive your blade into the glow.', 'Its wings beat you back.'],
          ['Break the windows to let in the dawn', 'smarts', 5, 'Sunrise floods the ward. The moth withers in the light.', 'The windows are shatter-proof.'],
          ['Ignore the spores and close in', 'resolve', 10, 'You breathe the plague and keep moving anyway.', 'Your fever peaks. Your legs fail.'],
        ],
      },
    ],
    win: 'The moth crumbles into grey dust, and the dust into nothing. Over the next week, every patient in the ward recovers. The nurses call it a miracle. You know better.',
    loss: 'The fever takes you in three days. Your death certificate lists an unknown illness.',
    ambush: 'A grey moth lands on your sleeve. It has a tiny human face. It is smiling.',
  },
];
