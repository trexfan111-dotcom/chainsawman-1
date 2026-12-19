import type { DevilStory } from './types';

/** Calamity-class devils: tremor, air raid, grave, blackout. */
export const CALAMITY_DEVILS: DevilStory[] = [
  {
    key: 'fear.tremor',
    epithet: 'Born from the fear of the ground itself betraying you.',
    lair: 'ruins',
    sighting: {
      text: 'The teacups rattle. Then the walls. Outside, a crab the size of a city block rises from a crack in the highway. Its shell is fractured asphalt, and every step it takes is an earthquake.',
      observe: ['Count the seconds between tremors', 'Seven seconds between steps. It is slow, and slowest when turning.', 'The aftershock knocks you down the stairs.'],
      flee: ['Get to open ground', 'You make it to the park as buildings sway around you. You are safe.', 'Falling debris clips you as you run.'],
      approach: ['Walk to the edge of the crack', 'The ground stills beneath your feet. A voice rumbles from the deep: "Stand on me, little one. I can make you immovable."', 'The ground splits under you. You barely climb out.'],
    },
    voice: {
      greet: 'The earth itself speaks, a rumble you feel in your bones. "I can make you as unmovable as bedrock. The tectonic price is {price}."',
      accept: 'The ground shudders once beneath your feet, and then you feel rooted, heavy and impossible to knock down.',
      haggleOk: 'You stand firm through three aftershocks without falling. The earth grumbles respectfully and settles for less.',
      haggleBad: 'You stumble. The earth laughs, a landslide sound. "More."',
      refuse: 'The tremor passes. Your apartment building gets a new crack running up the stairwell.',
      sacrifice: 'You give the deep a name. Somewhere a single house collapses, and only one house.',
    },
    hunt: [
      {
        bg: 'ruins', pose: 'hidden',
        text: 'The Tremor Devil has leveled two towns. The Bureau sends a full squad and you are in it. You walk through the ruins of a high school. The ground hums.',
        opts: [
          ['Map the fault lines', 'smarts', -5, 'You chart the crack it follows. You know exactly where it will surface.', 'The maps are useless. It makes new faults.'],
          ['Plant seismic charges', 'smarts', 5, 'The charges goad it up out of the earth right into your kill zone.', 'The charges collapse a building onto your squad.'],
          ['Lead the squad from the front', 'resolve', 5, 'Your squad follows you without question into the shaking ruins.', 'Half the squad breaks and runs.'],
        ],
      },
      {
        bg: 'ruins', pose: 'attack',
        text: 'It erupts from the ground in a shower of concrete. Each claw is a collapsing overpass. The world shakes so hard you cannot stand.',
        opts: [
          ['Climb onto its shell', 'strength', 10, 'You scale the cracked asphalt as it bucks beneath you.', 'It shakes you off like dust.'],
          ['Attack its legs during the seven-second gap', 'smarts', 5, 'Step, seven, strike. A leg cracks and it lurches sideways.', 'You miscount.'],
          ['Pull the squad back', 'flee', 0, 'You get everyone out alive. That is a victory of its own.', 'Not everyone makes it out.'],
        ],
      },
      {
        bg: 'ruins', pose: 'attack',
        text: 'The Tremor Devil\'s shell is splitting along a fault line, and inside you see red magma pulsing like a heart. It is trying to burrow back down.',
        opts: [
          ['Dive into the crack', 'resolve', 10, 'You drop into the split shell and strike at the molten heart.', 'The heat and the shaking are too much.'],
          ['Collapse the crack on it', 'smarts', 5, 'You blow the last charges and seal it beneath a hundred tons of rock.', 'It tunnels free.'],
          ['Pry the shell open wider', 'strength', 10, 'You haul on the asphalt plates until they snap apart.', 'The shell clamps shut.'],
        ],
      },
    ],
    win: 'The magma heart cools to black stone. The giant crab settles, and in a few hours it is indistinguishable from the rubble. The ground stops shaking for good.',
    loss: 'The earth opens beneath you and closes again. There is nothing left to bury.',
    ambush: 'The floor of the café drops two inches. Then the whole street begins to rise like the back of something waking up.',
  },
  {
    key: 'fear.air_raid',
    epithet: 'Born from the memory of sirens and the fear of fire falling from the sky.',
    lair: 'ruins',
    sighting: {
      text: 'At noon every siren in the city goes off at once. The sky darkens. Something huge hangs over the bay, a shape of black wings and rusted fuselage with a siren for a head. Bombs hang beneath it like ripe fruit.',
      observe: ['Watch from a bomb shelter', 'From the shelter you see it circle. It drops only where it hears panic.', 'A bomb lands close enough to deafen you.'],
      flee: ['Get underground', 'You shelter in the subway with thousands of others. The ground shakes for an hour.', 'The stampede to the shelters tramples you.'],
      approach: ['Stand in the open street', 'The siren stops. In the silence a voice drones from above: "You do not run. Interesting. Would you like a war of your own?"', 'A bomb drops twenty meters away. The shockwave throws you through a window.'],
    },
    voice: {
      greet: 'The siren winds down to a drone. "I can give you the firepower of an air force. Point, and I will burn it. My price, of course, is {price}."',
      accept: 'The siren sounds once, just for you. In your chest you feel the thrum of engines that will never stop.',
      haggleOk: 'You remind it that wars end, and treaties are signed. It drones angrily, then signs one with you at a lower price.',
      haggleBad: '"Negotiations have failed," it says. The sirens begin again. The price rises.',
      refuse: 'It circles you once and flies away over the bay. The sirens fall silent.',
      sacrifice: 'You name someone. The siren drones, banks, and turns its bombs toward a single address.',
    },
    hunt: [
      {
        bg: 'ruins', pose: 'hidden',
        text: 'The Air Raid Devil has bombed four coastal towns. Every Bureau unit is mobilised. You are on a rooftop with an anti-air battery and a radio that only plays static.',
        opts: [
          ['Kill the city\'s sirens', 'smarts', 0, 'You cut power to the sirens. Without panic to home in on, it circles blind and low.', 'The backup generators kick in.'],
          ['Stay calm and wait', 'resolve', 5, 'The calmer you are, the closer it flies.', 'Your hands shake. It hears you.'],
          ['Signal it with flares', 'strength', 0, 'It dives toward your flares, straight into the battery\'s range.', 'It drops a bomb on the flares, and on you.'],
        ],
      },
      {
        bg: 'ruins', pose: 'attack',
        text: 'It dives. The siren-head screams so loud the windows explode. Bombs fall in a line toward your position.',
        opts: [
          ['Fire the battery', 'strength', 5, 'The guns roar. A wing tears loose and it spirals, smoking.', 'The battery jams.'],
          ['Dive between the explosions', 'resolve', 10, 'You run through the falling line of bombs and leap onto its passing wing.', 'A blast catches you.'],
          ['Evacuate the rooftop', 'flee', 0, 'You get down the stairs before the roof goes up in flames.', 'You make it, half-deafened and bleeding.'],
        ],
      },
      {
        bg: 'ruins', pose: 'attack',
        text: 'One-winged, the Air Raid Devil crashes into the old shipyard. Its siren-head cranks weakly. Its heart is in the bomb bay: a red bomb that ticks.',
        opts: [
          ['Tear open the bomb bay', 'strength', 10, 'You rip the doors open and pull the red heart free.', 'The bay is sealed and burning.'],
          ['Defuse the heart', 'smarts', 10, 'Red wire. You cut it. The ticking stops.', 'Wrong wire.'],
          ['Smash the siren head', 'resolve', 5, 'Without its siren it cannot think. You finish it.', 'The siren screams one last time, right in your face.'],
        ],
      },
    ],
    win: 'The siren winds down for the last time. The red bomb goes cold in your hands. Across the city the all-clear sounds, and people come up from the shelters into the sun.',
    loss: 'The last thing you hear is the siren, impossibly loud, and then a white light.',
    ambush: 'Every siren in the city starts at once. A shadow passes over the street. Something begins to whistle as it falls.',
  },
  {
    key: 'fear.grave',
    epithet: 'Born from the fear of being buried, forgotten, and alone in the cold earth.',
    lair: 'graveyard',
    sighting: {
      text: 'In the old Kurosawa cemetery, every gravestone faces the same way: toward you. Among them stands a tall robed figure whose head is a weathered gravestone. The name on it is yours.',
      observe: ['Read the other gravestones', 'They are all names of people who have not died yet. It cannot take anyone whose name is not carved.', 'You find the date on your stone. You wish you had not.'],
      flee: ['Leave and never come back', 'You leave without looking back. The figure does not follow, yet.', 'Your legs feel buried in wet earth as you run.'],
      approach: ['Kneel at its feet', 'It looks down with no eyes. "Everyone comes to me in the end. I can make your end very far away, for a price."', 'Soil fills your mouth. You spit and choke and crawl away.'],
    },
    voice: {
      greet: 'The figure rasps through dirt. "I can rub your name from my stone. Let you walk past graves for decades longer. The cost is {price}."',
      accept: 'Somewhere a chisel scrapes, and a stone loses its name. You feel the grave close over without you in it.',
      haggleOk: 'You point out that everyone it buries is forgotten, including it. The figure is quiet a long while, then lowers its price.',
      haggleBad: 'It laughs like falling soil. "You argue with the grave? More."',
      refuse: 'It nods slowly and turns its stone face away. You hear digging, somewhere, all night.',
      sacrifice: 'You name someone. Their name appears, freshly carved, on a stone in the Kurosawa cemetery.',
    },
    hunt: [
      {
        bg: 'graveyard', pose: 'hidden',
        text: 'Mourners have been found buried alive in fresh graves at the Kurosawa cemetery. You enter at midnight with a shovel and a blade. The gravestones are turning to watch you.',
        opts: [
          ['Scratch out the names on the stones', 'smarts', 0, 'Without names to take, it rises in a fury to confront you.', 'You scratch for hours. There are too many.'],
          ['Lie in an open grave as bait', 'resolve', 15, 'Earth falls on your face. You wait. Something tall stands over you.', 'The earth keeps falling and you panic.'],
          ['Hold vigil with incense', 'looks', 0, 'You honour the dead. They rise to whisper where it hides.', 'The dead do not answer.'],
        ],
      },
      {
        bg: 'graveyard', pose: 'attack',
        text: 'It rises to eight feet, robes of grave-soil billowing. Hands burst from the ground around you, grabbing your legs and pulling you down.',
        opts: [
          ['Tear free of the hands', 'strength', 10, 'You rip free one hand at a time and charge.', 'The earth swallows you to the waist.'],
          ['Speak your own name defiantly', 'resolve', 10, 'You shout your name. You are not dead yet. The hands recoil.', 'Your voice comes out as a whisper.'],
          ['Run for the gate', 'flee', 0, 'You vault the cemetery gate. Behind you the ground settles, patient.', 'The gate is further than it looks.'],
        ],
      },
      {
        bg: 'graveyard', pose: 'attack',
        text: 'The Grave Devil kneels. The gravestone head cracks, and the crack runs through your carved name. Behind the stone is its heart, a red lantern burning in a tiny tomb.',
        opts: [
          ['Shatter the gravestone', 'strength', 10, 'The stone explodes into gravel. Your name goes with it.', 'Stone is very hard. It has had centuries to harden.'],
          ['Snuff the lantern', 'smarts', 5, 'You smother the flame with grave dirt.', 'The flame burns your fingers and stays lit.'],
          ['Bury it instead', 'resolve', 15, 'You shovel earth over the devil of graves until it is buried itself.', 'It climbs out of every hole you dig.'],
        ],
      },
    ],
    win: 'The gravestone head crumbles, and with it every name of the living carved in the cemetery. The stones turn back to face their own graves. For the first time in a hundred years, it is just a graveyard.',
    loss: 'You wake in a narrow dark place that smells of soil. Above you, faintly, a chisel is scraping.',
    ambush: 'At a funeral, the coffin lid opens. The figure that sits up has a gravestone for a head, and your name is on it.',
  },
  {
    key: 'fear.blackout',
    epithet: 'Born from the fear of the moment the lights go out and do not come back.',
    lair: 'void',
    sighting: {
      text: 'The whole city goes dark: every streetlight, every phone, every star. Only one bulb burns, dangling from nothing in the middle of the intersection. Under it stands a figure made of absence, a hole in the world shaped like a person.',
      observe: ['Stay inside the circle of light', 'You notice it cannot enter the light of the last bulb. It needs the bulb to stay lit to stay here at all.', 'The bulb flickers. In that instant you lose three fingers of feeling and an hour of memory.'],
      flee: ['Feel your way home in the dark', 'Hand over hand along the walls, you get home. The lights come back at dawn.', 'You walk in the dark for hours. Something walks beside you.'],
      approach: ['Step into the dark beside it', 'The cold is absolute. Its voice is the hum of a dead refrigerator: "I could make the dark yours. You would never need to fear it again."', 'Your eyes stop working. You crawl back into the light, blind for a day.'],
    },
    voice: {
      greet: 'The bulb buzzes. The absence speaks: "Take the dark. See without light, move without being seen. I will take only {price}."',
      accept: 'The bulb goes out. When your eyes adjust, there is no adjusting to do. You see in the dark now, and the dark sees you as one of its own.',
      haggleOk: 'You reach up and unscrew the bulb a quarter-turn. It flickers. The absence trembles, and its price drops.',
      haggleBad: 'Every light in the city dims a little more. "The night is long," it says, "and the price has grown."',
      refuse: 'The bulb flickers off, then on. You are alone at the intersection. The city lights come back one by one.',
      sacrifice: 'You speak a name into the dark. Somewhere a single light goes out, permanently.',
    },
    hunt: [
      {
        bg: 'void', pose: 'hidden',
        text: 'The Blackout Devil has swallowed three neighbourhoods. People who go into them do not come out. You step across the line where the streetlights end, carrying every light source you could find.',
        opts: [
          ['Find the last bulb', 'smarts', 0, 'You follow the faint hum of electricity to the bulb hanging in the dark.', 'There is no hum. There is no sound at all.'],
          ['Walk in total darkness, trusting your other senses', 'resolve', 15, 'With no light to betray you, you walk unseen right up to it.', 'The darkness gets into your head.'],
          ['Light a flare and charge', 'strength', 10, 'The flare blazes. The darkness recoils and the absence screams.', 'The flare goes out in your hand. All of them do.'],
        ],
      },
      {
        bg: 'void', pose: 'attack',
        text: 'The dark becomes solid. It grips you like deep water and begins to erase you, your fingertips first.',
        opts: [
          ['Fight toward the bulb', 'strength', 10, 'Inch by inch you drag yourself into the circle of light.', 'The dark takes your sense of direction.'],
          ['Remember who you are, out loud', 'resolve', 10, 'You speak your name, your mother\'s name, your first memory. The dark cannot erase what you hold on to.', 'You cannot remember your mother\'s face.'],
          ['Retreat toward the streetlights', 'flee', 0, 'You stagger back across the line into the light.', 'You make it out missing pieces of yourself.'],
        ],
      },
      {
        bg: 'void', pose: 'attack',
        text: 'The absence writhes around the last bulb. Its heart is the bulb itself, glowing red at the filament. If it goes out, the devil goes with it, and so might every light in the city.',
        opts: [
          ['Smash the bulb', 'strength', 5, 'Glass bursts. For a moment there is total dark.', 'Your hand passes through where the bulb was.'],
          ['Cut the cord it hangs from', 'smarts', 10, 'You follow the cord up into nothing and cut it.', 'There is no cord. There never was.'],
          ['Pour all your light into it', 'resolve', 15, 'You hold every flare and torch to the bulb until it burns white and bursts.', 'Your lights die one by one.'],
        ],
      },
    ],
    win: 'There is one perfect second of absolute darkness. Then every light in the city comes on at once, so bright that people cheer in the streets. Where the absence stood, there is only a burnt-out bulb.',
    loss: 'The dark finishes erasing you. Nobody remembers you were ever there. Even your photographs are just empty rooms.',
    ambush: 'The lights go out. Your phone dies. In the absolute dark, something stands very close, and breathes no breath.',
  },
];
