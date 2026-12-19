import type { DevilStory } from './types';

/** City devils: elevator, ringing, vertigo, drowning. */
export const CITY_DEVILS: DevilStory[] = [
  {
    key: 'fear.elevator',
    epithet: 'Born from the fear of being sealed in a small box, falling.',
    lair: 'elevator',
    sighting: {
      text: 'The office tower is empty after midnight, but one elevator keeps arriving at your floor. Ding. The doors open on darkness. Ding. Something inside breathes. The floor indicator reads -13.',
      observe: ['Watch the floor indicator', 'It only goes down. It cannot stop on a floor with a lit stairwell.', 'The numbers rearrange into a date. You think it might be the date you die.'],
      flee: ['Take the stairs. All forty floors.', 'Your legs burn but you reach the street. Behind you, distantly: ding.', 'On floor twenty the stairwell door opens into the elevator.'],
      approach: ['Step inside', 'The doors close gently. A voice like grinding cables says: "Going down? Or would you rather go up?"', 'The car drops three floors in free fall before slamming to a stop. Your knees buckle.'],
    },
    voice: {
      greet: 'The panel lights up with buttons that should not exist. "I can take you anywhere," the Elevator Devil hums. "Up, all the way up. The fare is {price}."',
      accept: 'The car rises, faster and faster, until your stomach drops and you feel lighter than you ever have. When the doors open, you are stronger.',
      haggleOk: 'You point at the inspection certificate: expired. The elevator shudders, embarrassed, and lowers the fare.',
      haggleBad: 'The lights cut out. The car drops a floor. "The fare has increased," it says calmly.',
      refuse: 'The doors open. "Watch your step," it says. You step out onto a floor that is not there, catch yourself, and run.',
      sacrifice: 'You give it a name. Somewhere a person you know presses the call button and waits for a car that arrives too fast.',
    },
    hunt: [
      {
        bg: 'office', pose: 'hidden',
        text: 'Six office workers have vanished between floors in the Kagami Tower. The building manager hands you a master key with trembling fingers. "It is the third car. It is always the third car."',
        opts: [
          ['Study the maintenance records', 'smarts', -5, 'The third car was installed in a building that collapsed in the quake of \'78. You know what it fears.', 'The records are a maze of signatures. You learn nothing.'],
          ['Ride the other cars and wait', 'resolve', 0, 'At 3 a.m. your car stops between floors, and the third car rises up alongside you.', 'You ride for hours. Your nerves fray.'],
          ['Pry open the shaft doors', 'strength', 5, 'You force the doors and peer into the shaft. The third car hangs there, open, waiting.', 'The doors snap shut on your arm.'],
        ],
      },
      {
        bg: 'elevator', pose: 'attack',
        text: 'The car lurches. The walls crush inward, mirrors cracking, and the ceiling hatch opens into a throat of cables. It is trying to swallow you whole.',
        opts: [
          ['Brace against the walls', 'strength', 5, 'You lock your arms and the walls stop, groaning.', 'The walls win. Something in your shoulder gives.'],
          ['Hit the emergency brake', 'smarts', 0, 'The car screams to a halt. The devil howls through the speaker.', 'The brake handle comes off in your hand.'],
          ['Climb out through the hatch', 'flee', 0, 'You climb the cables up to a landing and roll out onto the carpet. Alive.', 'You make it out, but a snapping cable lashes your back.'],
        ],
      },
      {
        bg: 'elevator', pose: 'attack',
        text: 'The Elevator Devil plunges into the shaft with you inside. The floors blur past: 30, 20, 10. Its heart, a red pulley, spins madly above you.',
        opts: [
          ['Cut the main cable', 'strength', 5, 'The cable parts with a crack like thunder. The pulley-heart tears loose.', 'The cable is too thick and the floors are running out.'],
          ['Force the doors at the right floor', 'smarts', 5, 'At exactly the lobby you wrench the doors open and leap free as it slams into the pit.', 'You misjudge the floor.'],
          ['Ride it down and strike at the bottom', 'resolve', 10, 'You do not flinch as it falls. At impact you drive your blade into the pulley.', 'The impact rattles every bone you own.'],
        ],
      },
    ],
    win: 'The car hits the bottom of the shaft and splits open like a seed. Inside are six business cards, neatly stacked. The building\'s elevators run perfectly ever after, and nobody ever uses the third car again.',
    loss: 'The doors close. The indicator counts down past the basement, past numbers that do not exist, and keeps going.',
    ambush: 'You step into an empty elevator and press the lobby button. The doors close. The button you pressed reads -13.',
  },
  {
    key: 'fear.ringing',
    epithet: 'Born from the fear of a sound in your head that will never stop.',
    lair: 'shrine',
    sighting: {
      text: 'In the silence after a festival, you hear a single high note. Nobody else does. On the shrine steps sits an ear the size of a car, with a temple bell hanging from its lobe. It is listening to your heartbeat.',
      observe: ['Hold your breath and listen back', 'You realise it can only hear what is loud. Silence is its blindness.', 'The ringing spikes into your skull. Your nose bleeds.'],
      flee: ['Cover your ears and run', 'The note follows for a mile, then fades.', 'You run, but the ringing comes with you, for weeks.'],
      approach: ['Whisper a question', 'The bell sways. A voice made of feedback answers: "I hear everything. I could let you hear it too."', 'The bell tolls once. You are on your knees, deaf for an hour.'],
    },
    voice: {
      greet: 'The bell tolls softly and the voice echoes inside your skull: "I will give you ears that hear lies, footsteps, heartbeats through walls. I only want {price}."',
      accept: 'The ringing spikes, then settles into a constant hum. You can hear the heartbeats of people in the next room.',
      haggleOk: 'You say nothing. Absolute silence, for a full minute. The ear twitches nervously and lowers its price.',
      haggleBad: 'You argue too loudly. The bell tolls and your ears bleed. "Louder means more," it says.',
      refuse: 'The ringing fades to nothing. Somehow the silence is worse.',
      sacrifice: 'You whisper a name. The bell tolls once, far away. Someone you know will never sleep quietly again.',
    },
    hunt: [
      {
        bg: 'shrine', pose: 'hidden',
        text: 'Monks at the mountain shrine have gone mad one by one, clawing at their ears. You climb the thousand steps at dusk. The high note starts at step three hundred.',
        opts: [
          ['Plug your ears with wax', 'smarts', -5, 'The wax muffles the note to bearable. You climb on.', 'The wax does nothing. The sound is inside you.'],
          ['Meditate with the surviving monk', 'resolve', 0, 'He teaches you to make your mind silent. The devil cannot find you.', 'You cannot quiet your thoughts. They are too loud.'],
          ['Ring the lower bell to draw it out', 'strength', 5, 'The great ear lifts its head and lumbers toward the sound, away from you.', 'Every bell on the mountain answers at once.'],
        ],
      },
      {
        bg: 'shrine', pose: 'attack',
        text: 'The ear rises on fleshy tendrils. Its bell swings and every toll is a physical blow, cracking stone lanterns and shaking your teeth loose.',
        opts: [
          ['Time your movement between tolls', 'smarts', 5, 'Toll, step, toll, step. You close in during the silences.', 'You mistime it. The toll lifts you off your feet.'],
          ['Smash the bell', 'strength', 5, 'Your strike cracks the bronze. The next toll comes out flat and wrong.', 'Hitting the bell makes it ring louder.'],
          ['Flee down the steps', 'flee', 0, 'You run down a thousand steps with blood in your ears and live.', 'You stumble halfway down.'],
        ],
      },
      {
        bg: 'shrine', pose: 'attack',
        text: 'The bell is cracked and the Ringing Devil reels. Deep in the canal of the ear something red pulses with every note. You will have to go in.',
        opts: [
          ['Dive into the ear canal', 'resolve', 10, 'You force yourself into the wet dark and strike the pulsing heart.', 'The noise inside is unbearable.'],
          ['Make total silence and wait', 'smarts', 5, 'You stop breathing. Blind without sound, it turns its canal toward you, and you strike.', 'Your heartbeat gives you away.'],
          ['Tear the bell free of its lobe', 'strength', 5, 'The bell rips free and the ear shrieks without a voice.', 'It is anchored deeper than flesh.'],
        ],
      },
    ],
    win: 'The note stops. For the first time in years, the mountain is perfectly silent. The surviving monk weeps with relief, and the cracked bell rolls down a thousand steps.',
    loss: 'The ringing rises until it is the only thing in the world. The monks find you on the steps, smiling and deaf, and you never come back.',
    ambush: 'A high ringing starts in your left ear. Then your right. Then the windows of the train start to crack.',
  },
  {
    key: 'fear.vertigo',
    epithet: 'Born from the fear of the edge, and the urge to step off it.',
    lair: 'rooftop',
    sighting: {
      text: 'On the rooftop across the street, a figure stands on the railing. It is impossibly tall and thin, limbs like folded tape measures, and its eyes are spirals. It waves at you. You feel the floor tilt.',
      observe: ['Fix your eyes on the horizon', 'Steady on the horizon, you see its trick: it only moves when you look down.', 'You look at its eyes. The world spins and you hit the floor.'],
      flee: ['Get away from the window', 'You crawl away. The dizziness fades.', 'You stagger back and crack your head on a shelf.'],
      approach: ['Go up to the roof', 'It stands on the edge beside you. "Isn\'t it beautiful down there?" it asks. "I could make you love heights."', 'Halfway across the roof your legs stop working and you crawl back.'],
    },
    voice: {
      greet: 'It leans out over the drop at an angle no living thing could hold. "Never fall," it croons. "Never fear an edge again. Just give me {price}."',
      accept: 'The world tips, then rights itself. From now on, high places feel like home.',
      haggleOk: 'You walk the railing beside it without looking down. Impressed, it laughs and halves the price.',
      haggleBad: 'Your knees wobble. It notices, delighted. "Ah, a little afraid. That costs extra."',
      refuse: 'It shrugs and steps off the roof. When you look over the edge, there is nothing below.',
      sacrifice: 'You give it a name. Days later, you hear about a fall from a balcony.',
    },
    hunt: [
      {
        bg: 'rooftop', pose: 'hidden',
        text: 'Nine jumpers in a month, all from the same row of towers, and none of them left a note. You stand on the highest roof in the wind. The city drops away on every side.',
        opts: [
          ['Rope yourself to the water tower', 'smarts', -10, 'Anchored, you feel the tilt but cannot fall. You wait.', 'The knot slips.'],
          ['Stand on the edge as bait', 'resolve', 10, 'You stand on the edge, terrified and unmoving. It comes to admire you.', 'Your stomach lurches. You almost go over.'],
          ['Search the stairwells', 'strength', 0, 'You find it folded up in a stairwell, sleeping like a bat.', 'The stairwell spirals forever.'],
        ],
      },
      {
        bg: 'rooftop', pose: 'attack',
        text: 'It unfolds, limbs snapping out to twenty feet, and the roof tilts sixty degrees. Gravel slides past you into the void.',
        opts: [
          ['Dig in and climb toward it', 'strength', 5, 'Fingers bleeding, you claw up the slope to its feet.', 'You slide toward the edge, scrabbling.'],
          ['Close your eyes; trust the ground', 'resolve', 5, 'With your eyes closed the roof is flat again. You walk straight at it.', 'You cannot trust it. You open your eyes and you are at the edge.'],
          ['Jump to the next building and run', 'flee', 0, 'You leap the gap and keep running. It does not follow.', 'You make the jump, barely.'],
        ],
      },
      {
        bg: 'rooftop', pose: 'attack',
        text: 'The Vertigo Devil teeters on the edge, its long body swaying. Its spiral eyes turn slower now. One push could send it over, or it could take you with it.',
        opts: [
          ['Shove it over the edge', 'strength', 5, 'It topples backward, limbs pinwheeling.', 'It grabs your collar as it falls.'],
          ['Strike the spiral eyes', 'smarts', 5, 'You hit the centre of a spiral and it shatters like a lens.', 'Looking into the spiral makes you lose your footing.'],
          ['Make it look down', 'resolve', 10, 'You point at the drop. For the first time it looks down, and it is afraid.', 'It laughs. It has never been afraid of falling.'],
        ],
      },
    ],
    win: 'It falls, and it keeps falling longer than the building is tall, until it is a speck, and then nothing. The world feels level for the first time in weeks.',
    loss: 'The roof tilts one last time. The wind is loud, and then very quiet.',
    ambush: 'On the station platform the yellow line starts to tilt toward the tracks. A long, thin figure beside you whispers, "Go on."',
  },
  {
    key: 'fear.drowning',
    epithet: 'Born from the fear of black water closing over your head.',
    lair: 'river',
    sighting: {
      text: 'Under the bridge the river is too still. A woman stands waist-deep in it with her long hair floating on the surface for meters around her. She is singing without opening her mouth. She is very beautiful, and you want to walk in.',
      observe: ['Bite your tongue and watch', 'The pain clears your head. You see the hair is made of grasping hands. It cannot leave the water.', 'You take a step into the shallows before you catch yourself.'],
      flee: ['Run before the song takes hold', 'You run until the song is just a memory.', 'You run, but you dream about the water for months.'],
      approach: ['Wade to the water\'s edge', 'She smiles. "Come in," she says. "Or make a promise, and you need never fear water again."', 'Hands seize your ankle. You kick free half-drowned.'],
    },
    voice: {
      greet: 'Her voice is like water filling a room. "Let me hold your breath for you. You will never drown, and never be cold. Only {price}, darling."',
      accept: 'She kisses your forehead and your lungs fill with cold water. Then they empty. You can breathe anything now.',
      haggleOk: 'You threaten to tell the city to dredge the river. Her smile cracks. "Fine. Less."',
      haggleBad: 'You hesitate at the water\'s edge. The hands in her hair stroke your ankles. "More," she sighs.',
      refuse: 'She sinks beneath the surface without a ripple. That night your bath runs cold and black.',
      sacrifice: 'She takes the name you give her and sings it softly. Somewhere, someone dreams of a river.',
    },
    hunt: [
      {
        bg: 'river', pose: 'hidden',
        text: 'Bodies keep washing up below the Amano Bridge, all smiling. You walk the riverbank at dusk. The water is black glass and the song is already starting.',
        opts: [
          ['Stuff your ears and watch for ripples', 'smarts', 0, 'Deaf to the song, you spot her floating hair under the bridge.', 'You miss the ripple. The song finds a gap.'],
          ['Wade in with a rope tied to a pylon', 'resolve', 5, 'The cold bites but the rope holds. She surfaces to investigate.', 'The current is stronger than the rope.'],
          ['Throw salt into the water', 'smarts', -5, 'The water hisses. She rises screaming.', 'The salt does nothing at all.'],
        ],
      },
      {
        bg: 'river', pose: 'attack',
        text: 'She rises out of the river, ten meters of hair lashing like whips, each strand ending in a pale hand. The water surges up the bank to pull you in.',
        opts: [
          ['Cut through the hair', 'strength', 5, 'Hands fall away like weeds. You carve a path toward her.', 'There are too many. They pull you under.'],
          ['Stay on dry ground; make her come out', 'smarts', 5, 'You retreat to the road. She strains toward you and her body tears at the edge of the water.', 'The water follows you up the bank.'],
          ['Climb the bridge and leave', 'flee', 0, 'You escape up the girders. The song fades behind you.', 'Hands pull at your ankles as you climb.'],
        ],
      },
      {
        bg: 'river', pose: 'attack',
        text: 'Half her hair is severed and the Drowning Devil sinks, gasping. Her heart glows red through the water at her breast, just beneath the surface.',
        opts: [
          ['Dive in after the heart', 'resolve', 10, 'You plunge into the freezing black and close your hand around the glow.', 'The cold and the dark close over you.'],
          ['Spear it from the bank', 'strength', 5, 'Your thrown blade punches through the water into the glow.', 'The water deflects your throw.'],
          ['Drain the shallows with the flood gates', 'smarts', 5, 'You crank the gate. The water drops and leaves her stranded on the mud.', 'The gate mechanism has rusted solid.'],
        ],
      },
    ],
    win: 'She dissolves into foam, and the river begins to flow again, loud and ordinary. Downstream, fishermen pull up nets full of fish for the first time in years.',
    loss: 'The water closes over your head. It is peaceful down here. She holds you and sings, and you smile like all the others.',
    ambush: 'Your bath water turns black. Long hair rises from the drain and wraps around your wrists.',
  },
];
