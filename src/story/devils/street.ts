import type { DevilStory } from './types';

/** Small street-level devils: vending machine, umbrella, hounds, needles. */
export const STREET_DEVILS: DevilStory[] = [
  {
    key: 'fear.vending',
    epithet: 'Born from the fear of machines that take and never give back.',
    lair: 'street_night',
    sighting: {
      text: 'At 2 a.m. the vending machine outside the laundromat glows a sickly green. Every can inside has been replaced by teeth. A salaryman feeds it a coin, and the slot opens far too wide.',
      observe: ['Watch how it feeds', 'You notice it can only reach things standing directly in front of its light. Its blind spot is the side.', 'You stare too long. Its display flickers to read YOUR NAME, and you stumble away shaking.'],
      flee: ['Walk away and never use that street again', 'You take the long way home. Behind you, a single coin drops.', 'You trip on the curb. The machine hums with something like laughter.'],
      approach: ['Put a coin in yourself', 'The machine prints a receipt. It reads: LET US MAKE A DEAL.', 'The slot snaps at your fingers. You pull back with a bleeding hand.'],
    },
    voice: {
      greet: 'The display scrolls: INSERT PAYMENT. Below it, a smaller line: {price}. A can drops into the tray. It is warm and beating.',
      accept: 'The machine dispenses a single gold coin. When you close your fist around it, something clicks inside your chest.',
      haggleOk: 'You kick the side panel exactly where the old ones jam. The display stutters: DISCOUNT APPLIED.',
      haggleBad: 'ERROR. PRICE ADJUSTED. Every light on the street goes out for a second.',
      refuse: 'OUT OF ORDER, the display reads. It will remember your face.',
      sacrifice: 'The machine considers the name you offer, then prints a receipt with their name on it. Somewhere across the city, someone stops answering their phone.',
    },
    hunt: [
      {
        bg: 'street_night', pose: 'hidden',
        text: 'The bounty file is thin: three missing persons, all last seen buying a drink. You find the machine wedged between two shuttered shops, humming. It is pretending to be asleep.',
        opts: [
          ['Approach from its blind side', 'smarts', -10, 'You slide along the wall outside its light. It never sees you coming.', 'You misjudge the angle. The light swings toward you and the slot opens.'],
          ['Smash the light panel', 'strength', 0, 'The glass shatters. The machine shrieks in a dial-up screech, blind and furious.', 'Your fist bounces off reinforced plastic. A can fires out and cracks against your ribs.'],
          ['Bait it with a coin on a string', 'resolve', 5, 'It lunges for the coin and wrenches itself half out of the wall. It is exposed.', 'It takes the coin, the string, and nearly your sleeve.'],
        ],
      },
      {
        bg: 'street_night', pose: 'attack',
        text: 'The machine tears itself free of the pavement on four cable-legs. Its front panel splits into a jaw lined with bottle caps. Cans orbit it like shrapnel.',
        opts: [
          ['Dodge the can barrage', 'strength', 0, 'You weave between hurtling cans and close the distance.', 'A can catches you in the temple. Your vision swims.'],
          ['Cut its power cable', 'smarts', 5, 'You yank the cord. It slows to a stagger, display dimming.', 'The cable is live. The shock throws you onto your back.'],
          ['Back off and call it in', 'flee', 0, 'You retreat and file a report. Someone else can deal with it.', 'You retreat, but not before a can clips your knee.'],
        ],
      },
      {
        bg: 'street_night', pose: 'attack',
        text: 'Sparking and dented, the Vending Machine Devil rears up, coin slot gaping. Inside you can see a red, wet light. That is its heart.',
        opts: [
          ['Drive your weapon into the slot', 'strength', 5, 'You jam steel into the slot up to your elbow.', 'The slot clamps down. You rip free, but it costs you.'],
          ['Pry open the service panel', 'smarts', 0, 'The panel pops loose, exposing the beating red core.', 'The panel is welded shut from the inside.'],
          ['Hold your ground and let it come', 'resolve', 10, 'It charges. You do not move. It runs straight onto your blade.', 'Your nerve breaks for half a second. Half a second is enough for it.'],
        ],
      },
    ],
    win: 'The machine topples face-first onto the pavement. Coins pour from it, hundreds of them, still warm. The last thing its display shows is THANK YOU.',
    loss: 'The machine slams you into a wall and dispenses can after can into your body until you stop moving. Then it settles back against the shops and pretends to sleep.',
    ambush: 'You stop at a vending machine for a drink. The coin slot opens wider, then wider, and something wet reaches out for your wrist.',
  },
  {
    key: 'fear.umbrella',
    epithet: 'Born from the fear of what waits under the umbrella beside you in the rain.',
    lair: 'street_rain',
    sighting: {
      text: 'In the downpour, the crowd at the crossing all hold black umbrellas. One of them has no person beneath it, just a single bare leg hopping in place and a long tongue tasting the rain.',
      observe: ['Count its hops', 'It hops three times, then pauses to listen. While it listens, its canopy is folded and soft.', 'You count, and it counts back in a voice like rain on cloth. You lose an hour without noticing.'],
      flee: ['Duck into a convenience store', 'The clerk locks the door behind you without a word. He has seen it too.', 'You run. It follows you hop-hop-hop for four blocks before it loses interest.'],
      approach: ['Step under its canopy', 'It is dry under there, and quiet. A voice asks if you would like to stay dry forever.', 'The canopy snaps shut around your head. You claw free, soaked and gasping.'],
    },
    voice: {
      greet: 'The umbrella tilts, rain sheeting off its ribs. "Share my shade," it says, "and I will keep every storm off you. The price is only {price}."',
      accept: 'It spins once, and a single dry drop falls onto your tongue. From now on the rain bends around you.',
      haggleOk: 'You point out that it is only a broken umbrella and the forecast is clear all week. It sulks and lowers its price.',
      haggleBad: 'Its tongue lashes across your cheek. "Rude. The price goes up."',
      refuse: 'It hops away into the storm. You hear it humming your name under the rain.',
      sacrifice: 'You give it a name. The umbrella goes looking for someone standing alone at a bus stop.',
    },
    hunt: [
      {
        bg: 'street_rain', pose: 'hidden',
        text: 'Seven umbrellas have been found in the gutter this month, each beside a pair of empty shoes. You wait at the crossing in the rain. Hundreds of black umbrellas pass you.',
        opts: [
          ['Look for one with no shadow beneath it', 'smarts', -5, 'There. Its shadow is the shape of a mouth. You fall in behind it.', 'You follow the wrong umbrella for three blocks. The right one finds you instead.'],
          ['Close your own umbrella and wait', 'resolve', 0, 'Soaked and patient, you watch until one umbrella tilts toward you hungrily.', 'The cold gets into your bones before the devil shows.'],
          ['Ask the crossing guard', 'looks', 0, 'The old guard points with his flag. "That one. Never stops for the light."', 'The guard looks at you blankly. His umbrella has no handle.'],
        ],
      },
      {
        bg: 'street_rain', pose: 'attack',
        text: 'The devil unfurls to the size of a car. Its ribs become claws and its tongue whips out in a long, wet coil. Around it, the rain falls upward.',
        opts: [
          ['Catch its tongue', 'strength', 5, 'You wrap the tongue around your forearm and yank. It flails off balance.', 'The tongue wraps YOU and drags you across the asphalt.'],
          ['Go for its single leg', 'strength', 0, 'You sweep the leg. It topples, ribs scraping the road.', 'It hops clear and lands on your back.'],
          ['Retreat into the subway', 'flee', 0, 'It cannot follow underground. You live to try another day.', 'You make it to the stairs, but its ribs rake your shoulder.'],
        ],
      },
      {
        bg: 'street_rain', pose: 'attack',
        text: 'On its back, canopy torn, the Umbrella Devil snaps open and closed like a gasping lung. The handle is where its heart is. It curls around something red.',
        opts: [
          ['Snap the handle', 'strength', 5, 'The wood cracks in your hands. The devil screams like wind through a broken window.', 'The handle is iron under the wood. It does not break.'],
          ['Turn it inside out', 'smarts', 0, 'One hard shove into the wind and its ribs bend backward. It is helpless.', 'The wind dies at the wrong moment.'],
          ['Stab through the canopy', 'resolve', 0, 'You drive your blade through the black cloth into whatever is inside.', 'Your blade tangles in the fabric.'],
        ],
      },
    ],
    win: 'The umbrella collapses into an ordinary heap of black cloth and bent wire. The rain stops all at once. Across the street, someone you never saw lowers their umbrella and stares.',
    loss: 'It folds around you like a coffin. When the rain clears, there is only a wet umbrella in the gutter and a pair of empty shoes beside it.',
    ambush: 'Someone steps under your umbrella to share it. You glance over. There is nobody there, only a leg, a tongue, and a smile made of wet black cloth.',
  },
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
