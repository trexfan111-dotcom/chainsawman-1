import type { DevilStory } from './types';

/** City devils: elevator, ringing, vertigo, drowning. */
export const CITY_DEVILS: DevilStory[] = [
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
