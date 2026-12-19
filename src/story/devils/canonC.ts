import type { DevilStory } from './types';

/** Canon devils, part C: fox, ghost, angel, curse. Never drawn. */
export const CANON_C: DevilStory[] = [
  {
    key: 'fear.fox',
    epithet: 'An old, proud devil who loves pretty faces and despises ugly ones. It bites.',
    lair: 'shrine',
    sighting: {
      text: 'At the old shrine on the hill, the fox statues have moved. They used to face the road. Now they all face the main hall, where something enormous is sleeping curled around the building, its tail wrapped twice around the roof.\n\nOne golden eye opens. It looks you up and down with obvious contempt, then with slightly less contempt.',
      observe: ['Watch it from behind a torii', 'It sniffs every visitor carefully and only snaps at the ones it finds ugly. Vanity is its weakness, and pride.', 'It catches you staring and bares a row of teeth the size of tombstones.'],
      flee: ['Bow politely and back away', 'You bow deeply and back down the steps. It huffs, mollified by your manners.', 'You trip on the steps. It laughs, a horrible barking laugh.'],
      approach: ['Offer it fried tofu', 'It sniffs the offering, then you. "Hmph. Your face is acceptable," it says. "I may let you call on me."', 'It eats the tofu and nips your hand.'],
    },
    voice: {
      greet: 'The great head lowers until one eye fills your vision. "Call my name and I will come, and I will bite anything you point at. In return, I will take {price}. And I will take it with my teeth."',
      accept: 'It bites you, quickly and almost gently. Afterwards, you can feel it waiting in the back of your mind, like a dog waiting for a command.',
      haggleOk: 'You compliment its tail. Sincerely and at length. It preens and lowers its price.',
      haggleBad: 'You insult it by accident. Its ears flatten. "Ugly AND rude," it says. The price goes up.',
      refuse: 'It sniffs. "Your loss," it says, and goes back to sleep.',
      sacrifice: 'You give it a name. It licks its enormous lips. That person is never seen again, though a fox is seen near their home.',
    },
    hunt: [
      {
        bg: 'shrine', pose: 'hidden',
        text: 'The shrine priest has gone missing, along with half the village\'s visitors. The fox has grown too proud and too hungry. You climb the stone steps at dawn, past fox statues that turn their heads to watch you.\n\nAt the top, the great fox is sunning itself on the roof of the main hall.',
        opts: [
          ['Approach with impeccable manners', 'looks', 5, 'You bow at every gate and leave an offering at every statue. By the time you reach the top, it is curious rather than hungry.', 'You forget one bow. It notices.'],
          ['Study the old shrine records', 'smarts', 0, 'The records say it cannot bear the smell of burning incense in its own shrine.', 'The records are written in a script you cannot read.'],
          ['Climb the hall to reach it', 'strength', 10, 'You climb the tiled roof while it dozes.', 'A tile slips and clatters down. One golden eye opens.'],
        ],
      },
      {
        bg: 'shrine', pose: 'attack',
        text: 'It rises, and keeps rising, until it blots out the morning sun. Its tails lash, smashing stone lanterns into gravel. When it opens its mouth you can see the remains of the shrine priest\'s robe caught on one tooth.\n\n"I was willing to like you," it says.',
        opts: [
          ['Burn the incense', 'smarts', 10, 'You light every incense stick at once. It reels back, sneezing and furious.', 'The incense will not light.'],
          ['Dodge its bite', 'strength', 15, 'Its jaws close on empty air with a sound like a car crash.', 'Its jaws close on your arm.'],
          ['Run down the steps', 'flee', 0, 'You run down a thousand steps. It does not leave the shrine.', 'It nips your back as you flee.'],
        ],
      },
      {
        bg: 'shrine', pose: 'attack',
        text: 'Wounded and furious, it crouches in the ruins of its own shrine, and for a moment it looks less like a god and more like a cornered animal. Its heart glows golden in its chest.',
        opts: [
          ['Strike at its heart', 'strength', 15, 'You leap for the golden glow.', 'Its tail sweeps you aside.'],
          ['Wound its pride', 'looks', 15, 'You tell it, calmly, that it has become ugly. It howls in genuine anguish, and its guard drops.', 'It does not believe you.'],
          ['Hold your ground as it charges', 'resolve', 15, 'You do not move. It runs onto your blade.', 'Nobody holds their ground against that.'],
        ],
      },
    ],
    win: 'The great fox collapses across the shrine steps. As it dies, it looks at you one last time and says, almost fondly: "Your face was acceptable." The Fox Devil will not return while you live, and the shrine statues turn back to face the road.',
    loss: 'It swallows you whole, and the fox statues turn to face the main hall again.',
    ambush: 'A fox crosses the road in front of you, then another, then a hundred. At the end of the road, something huge yawns.',
  },
  {
    key: 'fear.ghost',
    epithet: 'Born from the fear of what lingers. It sees your fear and squeezes.',
    lair: 'apartment',
    sighting: {
      text: 'In the abandoned apartment block, the hallway lights flicker in sequence, as if something is walking down the corridor. You see nothing. Then you see hands, dozens of them, sticking out of the walls, reaching for you.\n\nAt the end of the corridor stands a tall figure with no eyes, its face wrapped in a ragged shroud. You feel it looking straight into your fears.',
      observe: ['Calm your heartbeat', 'You notice it only grabs people who are afraid. The hands slide right past someone who is calm.', 'Your heart races and the hands grab your ankles.'],
      flee: ['Walk calmly out of the building', 'You force yourself to walk, not run. The hands let you pass.', 'You break into a run, and a hand grabs your hair.'],
      approach: ['Walk toward it without fear', 'It tilts its eyeless face, intrigued. "You are not afraid," it whispers. "That is rare. And useful."', 'A hand closes around your throat.'],
    },
    voice: {
      greet: 'Its whisper comes from every wall at once. "Lend me something, and I will lend you my hands. They can reach through walls and choke the fear out of your enemies. I want {price}."',
      accept: 'A cold hand rests on your shoulder, then sinks into it. From now on, when you are afraid, you can feel those hands waiting to help.',
      haggleOk: 'You explain, calmly, that you are not afraid of it. It cannot argue with calm. The price drops.',
      haggleBad: 'Your voice wavers. The hands tighten on your arms. The price goes up.',
      refuse: 'It fades back into the walls. For a long time afterward, you feel cold hands brushing past you in empty rooms.',
      sacrifice: 'You give it a name. That person feels hands around their throat every night until, one night, the hands do not let go.',
    },
    hunt: [
      {
        bg: 'apartment', pose: 'hidden',
        text: 'Residents of the Asano apartment block have been found strangled in their beds, with no marks on their necks. Only fear. You walk the empty corridors at midnight, and the lights flicker in sequence ahead of you.',
        opts: [
          ['Control your fear', 'resolve', 10, 'You breathe slowly until your heart is steady. The hands in the walls cannot find you.', 'Your fear spikes when a light bulb pops.'],
          ['Follow the flickering lights', 'smarts', 0, 'The lights lead you straight to its room.', 'The lights lead you in circles.'],
          ['Tear open the walls', 'strength', 10, 'You smash through the plaster and expose the hands, which recoil from the light.', 'The hands grab you through the hole.'],
        ],
      },
      {
        bg: 'apartment', pose: 'attack',
        text: 'Hands pour out of every wall, floor and ceiling. They grab your arms, your legs, your throat. The eyeless figure stands at the centre, whispering your worst fears in your own voice.',
        opts: [
          ['Stay calm while they choke you', 'resolve', 20, 'You do not panic. The hands loosen, confused.', 'Panic wins.'],
          ['Tear free', 'strength', 15, 'You rip yourself out of their grip.', 'There are too many hands.'],
          ['Crawl out the window', 'flee', 0, 'You drop to the fire escape. The hands cannot follow outside.', 'You escape with bruises around your throat.'],
        ],
      },
      {
        bg: 'apartment', pose: 'attack',
        text: 'The figure staggers, its shroud torn. Underneath, where its face should be, is a glowing red heart, beating in time with your fear.',
        opts: [
          ['Strike the heart', 'strength', 15, 'You plunge your blade into the glow.', 'The hands pull your arm back.'],
          ['Stop being afraid entirely', 'resolve', 20, 'Your fear goes quiet. The heart stops beating.', 'You cannot do it. Nobody could.'],
          ['Turn its hands against it', 'smarts', 15, 'You trick the hands into grabbing their master.', 'The hands only obey fear.'],
        ],
      },
    ],
    win: 'The hands sink back into the walls and stay there. The Asano apartment block is quiet for the first time in years. The Ghost Devil will not return in your lifetime.',
    loss: 'They find you in bed the next morning, perfectly peaceful, with no marks on your neck.',
    ambush: 'Your bedroom wall moves. A hand reaches out of it, then another, then a hundred.',
  },
  {
    key: 'fear.angel',
    epithet: 'A devil with a halo. Its touch steals years from whoever it lays a hand on.',
    lair: 'shrine',
    sighting: {
      text: 'In the hospital garden, a beautiful figure with feathered wings and a halo sits on a bench, looking bored. Pigeons land on it and then fall over, old and grey. A nurse brushes past it and suddenly looks ten years older.\n\nIt notices you and sighs. "Don\'t touch me," it says, without much interest. "Everyone who touches me dies."',
      observe: ['Watch from a distance', 'It never touches anyone on purpose. It seems tired of the whole business.', 'You get too close. It brushes your sleeve by accident and you feel a year slip away.'],
      flee: ['Back away', 'You back away. It waves lazily.', 'You back into it. You lose a year.'],
      approach: ['Sit at the far end of the bench', 'It glances at you. "You\'re either brave or stupid," it says. "I like stupid."', 'Your knee brushes its wing. Two years gone.'],
    },
    voice: {
      greet: 'It examines its fingernails. "I can give you a weapon made of the years I take. Swords made of lifetimes. I want {price}. I\'m not going to pretend that\'s fair."',
      accept: 'It touches you, just once, with the tip of one finger. You feel the years go. In their place, you feel a sword you could draw from the light.',
      haggleOk: 'You point out it doesn\'t even want this deal. It shrugs. "True." The price drops.',
      haggleBad: '"Don\'t argue with me," it sighs. "It\'s tiring." The price goes up anyway.',
      refuse: 'It shrugs again. "Probably smart," it says, and goes back to watching pigeons.',
      sacrifice: 'You give it a name. It sighs, gets up, and goes to shake that person\'s hand.',
    },
    hunt: [
      {
        bg: 'hospital', pose: 'hidden',
        text: 'Patients in the garden ward have been aging decades overnight. The angel does not seem to care about the bounty on its head. It is sitting on the same bench, as if waiting for someone to try.',
        opts: [
          ['Wear gloves and a full suit', 'smarts', 0, 'Not one inch of your skin is exposed. Its touch cannot reach you.', 'There is a gap at your wrist.'],
          ['Talk to it first', 'looks', 10, 'It is lonely. You talk for an hour before it realises you came to kill it.', 'It sees through you immediately.'],
          ['Attack from range', 'strength', 10, 'You hit it with a thrown spear before it even looks up.', 'It catches the spear without looking up.'],
        ],
      },
      {
        bg: 'hospital', pose: 'attack',
        text: 'It stands, finally interested, and draws a sword made of light. Made of years. You can see faces in the blade, people whose lifetimes it took.\n\n"Fine," it says. "Let\'s get this over with."',
        opts: [
          ['Block the sword', 'strength', 15, 'Your weapon holds against the blade of years.', 'The blade shatters your weapon.'],
          ['Never let it touch you', 'smarts', 15, 'You dodge every touch, every brush of feather.', 'A wing brushes your cheek. Five years gone.'],
          ['Retreat', 'flee', 0, 'You run. It does not chase you. It cannot be bothered.', 'You run, but a feather grazes you.'],
        ],
      },
      {
        bg: 'hospital', pose: 'attack',
        text: 'Its halo flickers and its wings droop. It looks almost relieved. "Are you actually going to do it?" it asks.',
        opts: [
          ['Do it', 'strength', 15, 'You strike.', 'You hesitate.'],
          ['Ask what it wants', 'resolve', 15, 'It tells you it wants to stop being tired. You give it what it wants.', 'It does not answer.'],
          ['Use its own sword', 'smarts', 15, 'You catch the blade of years and turn it back on its wielder.', 'The blade burns your hands.'],
        ],
      },
    ],
    win: 'Its halo goes out. It looks peaceful. The patients in the garden ward wake up younger. The Angel Devil will not return in your lifetime.',
    loss: 'It touches your face, gently, and you grow old in a single breath.',
    ambush: 'Someone with feathered wings bumps into you in a crowd. "Sorry," it says, as you feel ten years fall away.',
  },
  {
    key: 'fear.curse',
    epithet: 'Born from the fear of curses. Three nails, and the target dies.',
    lair: 'graveyard',
    sighting: {
      text: 'In the cemetery, something enormous and ragged hunches over a gravestone with nails driven into it: one, two, three. It hums a nursery rhyme. Its fingers are long iron nails.\n\nNearby, a man clutches his chest and falls. The thing hums a little louder.',
      observe: ['Count the nails', 'It needs three strikes on its target. One, two, three. Until the third, its victim can still run.', 'It notices you counting and starts counting you.'],
      flee: ['Run before it touches you', 'You run before it lays a finger on you. Safe.', 'Its nail grazes your arm as you turn. Somewhere behind you, it whispers: "One."'],
      approach: ['Ask it who it cursed', 'It looks up. "Everyone deserves it," it says, "but some people pay me to make sure."', 'It stabs you once in the arm with a nail. "One," it says pleasantly.'],
    },
    voice: {
      greet: 'It holds up a long iron nail. "Strike anyone three times with this, and I will do the rest. The price is {price}. Curses always cost."',
      accept: 'It presses a cold nail into your palm. It sinks into your skin. Now, when you are angry, you can feel the nail waiting.',
      haggleOk: 'You point out that a curse with no customers is worthless. It grumbles, and lowers the price.',
      haggleBad: 'It taps your forehead with a nail. "One," it says. "Shall we discuss price again?" The price goes up.',
      refuse: 'It shrugs and goes back to humming over its gravestone.',
      sacrifice: 'You give it a name. It drives three nails into a gravestone. Across the city, someone clutches their chest.',
    },
    hunt: [
      {
        bg: 'graveyard', pose: 'hidden',
        text: 'People across the city are dying of sudden heart failure, each with three small marks somewhere on their body. You follow the trail to the cemetery at midnight.',
        opts: [
          ['Wear iron armour', 'strength', 5, 'Its nails will have to pierce iron first.', 'The armour is too heavy to move in.'],
          ['Find its next target first', 'smarts', 5, 'You find the name carved on its latest gravestone and stand guard.', 'You find the wrong name.'],
          ['Hide in an open grave', 'resolve', 10, 'You lie in the dirt and wait for it to pass over you.', 'It stops right over your grave.'],
        ],
      },
      {
        bg: 'graveyard', pose: 'attack',
        text: 'It comes at you with all ten nail-fingers, humming. One strike and you are marked. Three and you are dead.',
        opts: [
          ['Never let it strike three times', 'smarts', 15, 'You dodge and weave, never letting it land a second strike.', 'A nail grazes your shoulder: one. Another catches your thigh: two. It hums the next line of the rhyme.'],
          ['Break its nails', 'strength', 15, 'You snap its nail-fingers one by one.', 'Iron does not snap easily.'],
          ['Run, now', 'flee', 0, 'You run before the second nail lands.', 'As you turn to run, a nail pricks the back of your neck. "One," it sings after you.'],
        ],
      },
      {
        bg: 'graveyard', pose: 'attack',
        text: 'It is missing half its nails and its humming has stopped. Its heart is a red nail driven into its own chest.',
        opts: [
          ['Drive the nail deeper', 'strength', 15, 'You hammer the red nail home.', 'It pulls the nail out first.'],
          ['Use its own nails against it', 'smarts', 15, 'You snatch a fallen nail and strike it once, twice, three times. It stops humming.', 'You land two strikes, and it catches your wrist before the third.'],
          ['Endure its last strike', 'resolve', 15, 'It strikes you a third time and you do not die. You strike back.', 'Three is three. Your heart stutters, and for a moment you cannot move at all.'],
        ],
      },
    ],
    win: 'It falls among the gravestones, and the deaths across the city stop. The Curse Devil will not return in your lifetime. The three small marks on your arm fade.',
    loss: 'One. Two. Three. The humming stops.',
    ambush: 'A cold nail taps your shoulder from behind. "One," a voice whispers.',
  },
];
