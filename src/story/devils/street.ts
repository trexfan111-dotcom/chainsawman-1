import type { DevilStory } from './types';

/** Small street-level devils: vending machine, umbrella, hounds, needles. */
export const STREET_DEVILS: DevilStory[] = [
  {
    key: 'fear.hounds',
    epithet: 'Born from the fear of being chased by something faster than you.',
    lair: 'alley',
    sighting: {
      text: 'From the end of the alley comes panting and the click of too many claws on concrete. It looks like a dog stitched together from six dogs. It has two tails, nine legs, and one enormous mouth.',
      observe: ['Watch how it moves', 'Its legs tangle when it turns. It is fast in straight lines and clumsy in corners.', 'It sees you watching and howls. Every dog in the district answers.'],
      flee: ['Do NOT run. Walk slowly away', 'You walk. It sniffs the air and lets you go.', 'Your legs run without permission. It chases you to your front door.'],
      approach: ['Hold out your hand', 'It sniffs your hand and whimpers like a puppy. A voice in its throat says: "Feed me and I am yours."', 'It bites. Not hard, but deep enough to scar.'],
    },
    voice: {
      greet: 'The hound sits, all nine legs folding. "Loyal," it growls. "I can be loyal. Throw me a bone: {price}. Then I hunt for you."',
      accept: 'It licks your palm, and your blood tingles. You smell everything now, and you can hear the hearts of things that are afraid of you.',
      haggleOk: 'You crouch, look it in the eyes and refuse to blink. It lowers its head. "Fine. Less."',
      haggleBad: 'You hesitated. Dogs know when you hesitate. "More," it snarls.',
      refuse: 'It bares its teeth and backs into the dark. It has your scent now.',
      sacrifice: 'You give it a name and an address. The hound licks its many lips and is gone before you finish speaking.',
    },
    hunt: [
      {
        bg: 'alley', pose: 'hidden',
        text: 'The bounty says the hound has taken eleven people from the old market district. You find drag marks and torn clothing. Somewhere ahead, something is gnawing.',
        opts: [
          ['Approach from downwind', 'smarts', -5, 'The wind is in your face. It never smells you coming.', 'The wind shifts. The gnawing stops.'],
          ['Leave a trail of raw meat', 'smarts', 0, 'It follows the trail straight into your chosen dead-end.', 'It eats the meat and doubles back around you.'],
          ['Walk straight in, loud', 'resolve', 10, 'You bang a pipe on every wall. It charges blind with rage, right where you want it.', 'Loud was a mistake. It comes from behind.'],
        ],
      },
      {
        bg: 'alley', pose: 'attack',
        text: 'It explodes out of the dark, a flood of legs and teeth. Its jaw unhinges wide enough to swallow a bicycle.',
        opts: [
          ['Dodge into a corner and let it trip', 'smarts', 0, 'It skids and its legs tangle. It crashes into the bins.', 'It turns sharper than you thought possible.'],
          ['Brace your weapon and meet the charge', 'strength', 5, 'Steel meets snout. It yelps and recoils, bleeding.', 'The impact throws you ten feet.'],
          ['Climb a fire escape', 'flee', 0, 'Dogs cannot climb. You wait it out and slip away at dawn.', 'It catches your ankle as you climb.'],
        ],
      },
      {
        bg: 'alley', pose: 'attack',
        text: 'Wounded, the Hound Devil circles you, all nine legs shaking. It whimpers like a beaten dog and then lunges again, throat exposed for one instant.',
        opts: [
          ['Strike at the throat', 'strength', 5, 'You find the throat in the tangle of fur.', 'You hit fur and fat and nothing vital.'],
          ['Throw your jacket over its eyes', 'smarts', 0, 'Blinded, it snaps at nothing. You have all the time you need.', 'It shreds the jacket in a heartbeat.'],
          ['Pin it and do not let go', 'resolve', 5, 'You hold on through claws and teeth until it stops struggling.', 'You cannot hold it. Nobody could.'],
        ],
      },
    ],
    win: 'The hound collapses and comes apart at its stitches into six ordinary, very dead dogs. Every dog in the district stops barking at once.',
    loss: 'You go down under the weight of nine legs. The last thing you hear is panting, very close to your ear.',
    ambush: 'You hear claws behind you on the empty street, too many of them and getting faster. You turn and it is already in the air.',
  },
  {
    key: 'fear.needles',
    epithet: 'Born from the fear of the needle, the injection, the doctor who says this will only sting.',
    lair: 'hospital',
    sighting: {
      text: 'In the hospital corridor after hours, a nurse in a pristine uniform walks the wrong way. Her arms are bundles of syringes. Her face is a mask of surgical tape. She stops outside a sleeping child\'s room.',
      observe: ['Watch from behind the vending machine', 'She avoids the window light. Bright light makes her flinch and recalibrate.', 'She turns. A syringe lifts in your direction. You flee with your heart hammering.'],
      flee: ['Pull the fire alarm and run', 'Sirens wail. Real staff flood the corridor. She is gone.', 'You pull the alarm. She is standing right beside you.'],
      approach: ['Ask if she needs help', 'She tilts her head. "A brave patient. I could make you braver."', 'A syringe slides into your arm before you finish the sentence.'],
    },
    voice: {
      greet: '"Roll up your sleeve," the Needle Devil says kindly. "One little prick, and you will never feel pain the same way again. The price? {price}."',
      accept: 'The injection burns, then numbs. Pain will dull for you from now on. The tape over her mouth crinkles into a smile.',
      haggleOk: 'You quote the hospital\'s patient rights at her, chapter and verse. She tuts and adjusts the dosage.',
      haggleBad: '"Non-compliant," she sighs, and draws up a larger syringe.',
      refuse: 'She notes something on a clipboard made of skin. "Follow-up appointment pending."',
      sacrifice: 'She takes the name you give her and checks it against a chart. "Ah, yes. Overdue." She walks toward the elevators humming.',
    },
    hunt: [
      {
        bg: 'hospital', pose: 'hidden',
        text: 'Patients in Ward 6 have been dying of injections nobody prescribed. You walk the night shift corridors under flickering lights and smell antiseptic and something sweeter.',
        opts: [
          ['Check the medication logs', 'smarts', -5, 'One entry repeats every night at 3:17 a.m. You know where and when she will be.', 'The logs are written in a hand that makes your eyes ache.'],
          ['Pose as a patient', 'looks', 0, 'You lie in bed with your eyes half-closed. At 3:17 the door creaks open.', 'You fall genuinely asleep. You wake with a fresh puncture mark.'],
          ['Turn every light on full', 'resolve', 0, 'Bright light floods the ward. Somewhere, something hisses.', 'The breakers trip. Darkness, and the click of syringes.'],
        ],
      },
      {
        bg: 'hospital', pose: 'attack',
        text: 'She unfolds from the ceiling, spider-limbed, a hundred needles bristling from her arms. She drips from every tip.',
        opts: [
          ['Use a gurney as a shield', 'strength', 0, 'Needles thunk into the mattress. You ram her into the wall.', 'A needle finds the gap. Your arm goes numb.'],
          ['Hit the lights again', 'smarts', 0, 'The flash blinds her. Her needles spray wild.', 'She was ready for that one.'],
          ['Retreat through the stairwell', 'flee', 0, 'You escape down twelve flights. She does not follow past the ground floor.', 'You escape, but three needles come with you.'],
        ],
      },
      {
        bg: 'hospital', pose: 'attack',
        text: 'Half her needles snapped, the Needle Devil crouches in the shattered light of the nurse station. Behind the tape mask, a single eye opens.',
        opts: [
          ['Rip off the mask', 'strength', 5, 'The tape tears free. Beneath it is the eye, and nothing protecting it.', 'The tape is her skin. It will not come off.'],
          ['Turn her own syringe on her', 'smarts', 5, 'You plunge her own needle into that eye.', 'She is faster with needles than you will ever be.'],
          ['Endure the needles and close in', 'resolve', 5, 'They pierce you and you keep coming.', 'The numbness takes your legs out from under you.'],
        ],
      },
    ],
    win: 'She shatters like dropped glassware. Hundreds of empty syringes skitter across the floor. In Ward 6, a child wakes from a long fever.',
    loss: 'The needles find you one by one until you cannot feel anything at all. She tucks you into a hospital bed and tapes your eyes shut.',
    ambush: 'At your check-up the nurse says "just a little scratch." Her hands are made of needles, and there are a lot more than one.',
  },
];
