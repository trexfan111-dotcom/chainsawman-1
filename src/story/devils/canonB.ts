import type { DevilStory } from './types';

/** Canon devils, part B: darkness, death, famine, future. Never drawn. */
export const CANON_B: DevilStory[] = [
  {
    key: 'fear.darkness',
    epithet: 'One of the primal fears, older than any city. It has never been killed.',
    lair: 'void',
    sighting: {
      text: 'You blink, and the world is gone.\n\nNo street, no sky, no ground under your feet: only darkness so complete it has weight. Far off, in a row, stand figures in white, their arms folded as if in prayer. You realise with slow horror that they are people, and their arms are not folded. They are missing.\n\nSomething vast moves in the dark. It is not looking at you. You are simply too small to notice.',
      observe: ['Stay completely still', 'You notice the figures in white were all moving when they were taken. The dark takes what struggles. Stillness is the only shelter.', 'Your heart is beating too loudly. Something in the dark turns toward the sound.'],
      flee: ['Close your eyes and walk', 'You walk with your eyes shut for what feels like days. When you open them you are standing in your own kitchen, and the clock says one second has passed.', 'You walk for hours. You come back missing a fingernail and every memory of your tenth birthday.'],
      approach: ['Call out to it', 'The darkness answers, from every direction at once: "Few call to me. Fewer are answered. What do you want, small light?"', 'Your voice does not carry. Something cold touches your arm and you lose feeling in it for a week.'],
    },
    voice: {
      greet: 'The voice comes from everywhere and nowhere. "I am the dark before the first fire. I can lend you a piece of what came before light. It will cost {price}. The dark always collects."',
      accept: 'The dark pours into your eyes. When it clears, the shadows in every room look back at you like old friends. You are never truly in the light again.',
      haggleOk: 'You remind it that without light there is no darkness. For a long time there is silence, then something like amusement. The price shrinks.',
      haggleBad: '"Light bargains. Darkness takes," it says. Your shadow does not follow you home that night. The price grows.',
      refuse: 'The world returns. You are in the middle of a crossing, holding up traffic. People are honking. You have never been so happy to hear car horns.',
      sacrifice: 'You speak a name into the dark. The next time that person turns off their bedroom light, they do not wake up.',
    },
    hunt: [
      {
        bg: 'void', pose: 'hidden',
        text: 'Nobody hunts the primal fears. You are not hunting it either, not really. The Bureau sent you to recover the bodies of the last team, and the doorway into the dark opened in front of you anyway.\n\nInside there is nothing to see and nothing to hear. Your flashlight beam stops a metre from the lens as if hitting a wall. Somewhere ahead, the white figures stand in their perfect row.',
        opts: [
          ['Move only when it moves', 'resolve', 10, 'You match your steps to the vast shifting of the dark. It does not notice one more small thing moving with it.', 'You move out of rhythm, and something takes notice.'],
          ['Follow the white figures', 'smarts', 5, 'The figures are arranged like a path. You follow them toward the centre.', 'The figures are arranged like a trap.'],
          ['Burn every flare at once', 'strength', 15, 'For one second there is light, and in that second you see where it is.', 'The flares go out one by one without a sound.'],
        ],
      },
      {
        bg: 'void', pose: 'attack',
        text: 'It turns its attention to you, and that attention is a physical force. The dark presses on you from every direction. Hands made of nothing pull at your arms.\n\nYou understand now what happened to the people in white. The dark does not kill. It takes, piece by piece, until there is nothing left to struggle.',
        opts: [
          ['Hold your arms tight and push forward', 'strength', 20, 'You keep your arms locked to your chest and walk into the pressure, one step at a time.', 'It peels your arms away.'],
          ['Remember the brightest day of your life', 'resolve', 20, 'You fill your mind with sunlight and summer. The dark recoils, as if burned.', 'It takes the memory as you hold it up.'],
          ['Stop struggling and wait for it to pass', 'flee', 0, 'You go limp and let the dark move past you like a tide. When you open your eyes, you are outside.', 'You stop struggling, but it takes something anyway.'],
        ],
      },
      {
        bg: 'void', pose: 'attack',
        text: 'For an instant, impossibly, the darkness flinches. You have hurt it. Somewhere in the centre of everything, a single point pulses, darker than dark: the heart of the first fear.\n\nNo human has ever been this close and lived.',
        opts: [
          ['Strike the heart', 'strength', 25, 'You bring everything you have down on that point.', 'Your blade passes through nothing.'],
          ['Pour every light you carry into it', 'resolve', 25, 'You flood the heart with light until the dark screams without a voice.', 'The light disappears into it like water into sand.'],
          ['Name it', 'smarts', 25, 'You name the oldest fear out loud, and for one second it is small enough to kill.', 'It has had a billion names. One more means nothing.'],
        ],
      },
    ],
    win: 'Light returns, and it is the most beautiful thing you have ever seen. The people in white fall to the ground beside you, gasping, alive, and somehow whole. You did what nobody has done. The Darkness Devil will not return while you live. Somewhere in hell, every devil heard about it.',
    loss: 'They find you years later, standing in a perfect row with the others, dressed in white, arms gone, smiling peacefully at nothing.',
    ambush: 'You turn off your bedroom light and the dark does not end at the walls. It goes on and on, and somewhere very far away, something vast turns to look.',
  },
  {
    key: 'fear.death',
    epithet: 'The oldest fear of all. Every living thing owes it a debt.',
    lair: 'graveyard',
    sighting: {
      text: 'At your grandmother\'s funeral, everyone in the room stops talking at once. A woman you have never seen walks down the aisle between the chairs. Flowers wilt as she passes. Candles bend away from her.\n\nShe stops at the coffin, rests her hand on the lid, and says something too quiet to hear. Then she looks up, straight at you, and you know with absolute certainty that one day she will come back for you.',
      observe: ['Watch her, and do not breathe', 'She touches only those whose time has already come. She cannot hurry anyone. She can only wait.', 'Your breath fogs in front of you. She smiles, very slightly.'],
      flee: ['Leave the funeral', 'You walk out into the sunlight and keep walking. The flowers along the path do not wilt.', 'The flowers wilt as you pass. You are frightened for a very long time.'],
      approach: ['Speak to her', 'She looks at you with something like pity. "Everyone asks for more time," she says. "Very few offer anything for it."', 'You open your mouth and cannot remember how to speak. She walks out without a word.'],
    },
    voice: {
      greet: 'She sits beside you in the empty chapel, hands folded in her lap. "I will come for you. That is not a threat, only a fact. But I can lend you a little of what I am, for {price}. Everyone pays me eventually."',
      accept: 'She kisses your forehead. It is the coldest thing you have ever felt. After that, you notice how everyone around you is slowly dying, and you can feel exactly how long each of them has left.',
      haggleOk: 'You point out that she gets everyone in the end anyway, so why rush? She almost laughs. The price shrinks.',
      haggleBad: '"I do not negotiate. I simply arrive," she says. A clock somewhere stops. The price grows.',
      refuse: 'She nods, unsurprised. "Then I will see you later," she says. Everyone says that. Only she means it.',
      sacrifice: 'You give her a name. She sighs, rises, and goes. That person dies peacefully in their sleep, decades early.',
    },
    hunt: [
      {
        bg: 'graveyard', pose: 'hidden',
        text: 'You cannot kill death. Everyone says so. But you have buried too many people this year, and something in you has broken loose.\n\nYou find her in the oldest cemetery in the city at midnight, sitting on a gravestone and reading the names on it, one by one, as if they were letters from old friends.',
        opts: [
          ['Approach without fear', 'resolve', 20, 'You walk up to her the way you would approach an old enemy. She looks up, interested.', 'Your knees give out at the edge of the cemetery.'],
          ['Hide among the graves', 'smarts', 10, 'You lie among the dead, as still as they are. She does not notice one more.', 'She knows exactly who is dead and who is not.'],
          ['Bring flowers for the dead', 'looks', 10, 'You place flowers on every grave as you walk. She watches, moved despite herself.', 'The flowers wilt in your hands.'],
        ],
      },
      {
        bg: 'graveyard', pose: 'attack',
        text: '"You came to kill me," she says, and the cemetery begins to fill. The dead rise from their graves, not as monsters but as themselves: old, young, weeping, smiling. Every one of them reaches for you, wanting you to stay.\n\nYou recognise faces. Your grandmother. A friend from school. People you loved.',
        opts: [
          ['Push through the dead', 'strength', 20, 'You hold back tears and push past them. They let you go, one by one.', 'You cannot hurt them. You stop.'],
          ['Tell them goodbye properly', 'resolve', 20, 'You say goodbye to each of them. They smile and lie back down.', 'You cannot say it. They hold on.'],
          ['Run from the cemetery', 'flee', 0, 'You run, and the dead do not chase you. They only wave.', 'One of them holds on to your sleeve until it tears.'],
        ],
      },
      {
        bg: 'graveyard', pose: 'attack',
        text: 'She stands alone now among empty graves. For the first time since the world began, death looks uncertain.\n\n"If you kill me," she says quietly, "who will you be afraid of?"',
        opts: [
          ['Kill her anyway', 'strength', 25, 'You do not answer. You strike.', 'Your blade rusts to dust before it touches her.'],
          ['Answer her honestly', 'resolve', 25, 'You tell her the truth, and the truth is enough to wound her.', 'You have no answer. Nobody does.'],
          ['Take her place, for one second', 'smarts', 25, 'You lie down in an open grave and pretend to be dead. She leans over to collect you, and you strike.', 'She was never fooled. She knows the dead.'],
        ],
      },
    ],
    win: 'She falls, and as she falls she smiles. For a single day, nobody anywhere in the world dies. Then people start dying again, as they must, but the Death Devil herself is gone. She will not return while you live, which means, strangely, that you are no longer afraid of dying.',
    loss: 'She takes your hand gently. "It is time," she says. "It always was." You go with her quietly.',
    ambush: 'The flowers on your windowsill wilt all at once. The clock stops. You hear soft footsteps in the hallway that you have always known you would hear one day.',
  },
  {
    key: 'fear.famine',
    epithet: 'One of the four horsemen of fear. Where it walks, the shelves are empty.',
    lair: 'ruins',
    sighting: {
      text: 'At the supermarket, every shelf is empty. Not looted: simply empty, as if the food was never there. A child is crying for something to eat. Across the car park a thin figure in a beautiful dress picks at a single grain of rice with chopsticks, looking politely bored.\n\nEveryone near it has gone pale and hollow-cheeked. Your stomach cramps with sudden, unbearable hunger.',
      observe: ['Watch who it takes from', 'It takes from those who want the most. The man with three full bags falls first. The monk with an empty bowl is untouched.', 'The hunger takes over your mind. You find yourself chewing on your sleeve.'],
      flee: ['Get as far away as you can', 'You run until the hunger fades. Behind you, the shelves stay empty.', 'You run, but the hunger follows you for days.'],
      approach: ['Offer it your lunch', 'It looks at your offered food with mild interest. "How generous," it says. "Most people hoard. I could use someone generous."', 'It takes the lunch, and with it every bite you have eaten this week. You collapse.'],
    },
    voice: {
      greet: 'It dabs its lips with a silk napkin. "I can make your enemies starve while you never go hungry. I can make a whole city kneel for bread. It will cost {price}. Appetite is expensive."',
      accept: 'It feeds you a single grain of rice. You will never be hungry again. You will also never quite taste food again.',
      haggleOk: 'You fast in front of it, perfectly calm, for a full hour. It is impressed. The price shrinks.',
      haggleBad: 'Your stomach growls in the middle of your argument. It laughs delicately. The price grows.',
      refuse: 'It shrugs and moves on. The shelves behind it slowly fill up again.',
      sacrifice: 'You give it a name. That person never feels full again, no matter how much they eat.',
    },
    hunt: [
      {
        bg: 'ruins', pose: 'hidden',
        text: 'Three districts are starving. The aid trucks arrive full and are found empty at the city line. You walk into the hunger zone with an empty stomach on purpose, because you have learned the one thing the files agree on: it takes from those who want.\n\nThe streets are full of people sitting quietly, too weak to move.',
        opts: [
          ['Fast for three days first', 'resolve', 10, 'You want nothing. It cannot find anything in you to take hold of.', 'You are too weak to fight after three days.'],
          ['Follow the empty supply trucks', 'smarts', 5, 'The trail of empty trucks leads straight to an abandoned banquet hall.', 'The trucks go in circles.'],
          ['Bring food as bait', 'strength', 10, 'You carry a whole crate of food. It cannot resist coming to take it.', 'It takes the food, and your strength with it.'],
        ],
      },
      {
        bg: 'ruins', pose: 'attack',
        text: 'It sits at the head of a long, empty banquet table, and as you approach, the hunger hits you like a wave. Your vision blurs. Your hands shake. Every cell in your body screams for food.\n\n"Sit," it says. "Eat with me."',
        opts: [
          ['Refuse the seat', 'resolve', 20, 'You stay standing. Hunger is just pain, and you have lived with pain before.', 'You sit down without deciding to.'],
          ['Flip the table', 'strength', 15, 'The table goes over. The spell breaks for a moment.', 'The table is too heavy for a starving person.'],
          ['Back out and get help', 'flee', 0, 'You stagger out to the street and eat a whole loaf of bread from an aid worker. You live.', 'You make it out, barely.'],
        ],
      },
      {
        bg: 'ruins', pose: 'attack',
        text: 'It rises, thin as a rake, and for the first time looks hungry itself. Its heart beats inside a delicate ribcage, as fragile as a bird\'s.\n\n"Everyone is hungry," it says. "Even me."',
        opts: [
          ['Break the ribcage', 'strength', 20, 'You strike the fragile cage.', 'It is fragile, but it is very fast.'],
          ['Feed it until it bursts', 'smarts', 20, 'You pour every scrap of food you have into it. It cannot stop eating.', 'It was never going to be full.'],
          ['Starve it of your fear', 'resolve', 20, 'You stop being afraid of hunger. With nothing to feed on, it weakens.', 'You are still afraid.'],
        ],
      },
    ],
    win: 'It collapses, and the banquet table groans under a sudden flood of food. Across three districts, the shelves fill up again overnight. The Famine Devil will not return in your lifetime. People stop you on the street to hand you snacks for years.',
    loss: 'You sit at the banquet table, hollow and smiling, waiting for a meal that will never come.',
    ambush: 'Your fridge is empty. So is the shop downstairs. So is every shop on the street. Somewhere nearby, someone is eating very slowly and very politely.',
  },
  {
    key: 'fear.future',
    epithet: 'Born from the fear of what comes next. It lives in the eye of whoever it chooses.',
    lair: 'bureau',
    sighting: {
      text: 'In a sealed room at the Bureau, a cell door opens. Inside, something sits on a throne of filing cabinets. It is dancing. It is singing about the future, loudly and badly, and every prediction it shouts comes true a second later.\n\n"You!" it shouts at you. "You! I see your future! It is TERRIBLE! It is WONDERFUL! Come here!"',
      observe: ['Listen to its predictions', 'You notice it only sees a few seconds ahead clearly. Further than that, it guesses, and it loves guessing.', 'It predicts that you will trip. You do.'],
      flee: ['Close the cell door', 'You shut the door. Behind it, the singing continues: "Coward! Coward! You will be back!" You will.', 'It predicts the door will stick. It does.'],
      approach: ['Step into the cell', 'It claps delightedly. "I knew you would! I always know! Let me live in your eye, and you will know too!"', 'It predicts you will fall on your face. You do. It laughs for ten minutes.'],
    },
    voice: {
      greet: 'It leans so close you can see the future reflected in its eyes. "Let me live in your eye! I will show you what is coming! All of it! The price is {price}, and I promise it is worth it! I know, because I have seen it!"',
      accept: 'Something presses against your eye, and the world doubles. You can see a few seconds ahead now: every punch, every fall, every word before it is said.',
      haggleOk: 'You tell it you already know it will accept a lower price. It stares at you, then roars with laughter. "You are RIGHT!" The price drops.',
      haggleBad: '"I already saw you try that!" it sings. The price goes up.',
      refuse: '"I KNEW you would say that!" it shrieks, delighted. "And I know you will be back!"',
      sacrifice: 'You give it a name. It sings a short, cheerful song about how that person dies next Thursday. They do.',
    },
    hunt: [
      {
        bg: 'bureau', pose: 'hidden',
        text: 'Killing something that knows what you will do before you do it is supposed to be impossible. You have prepared anyway, because the Bureau has decided it knows too much.\n\nIt is waiting for you in the sealed room, already laughing. "I KNEW you would come!" it shouts. "I know how this ends!"',
        opts: [
          ['Decide nothing in advance', 'resolve', 15, 'You walk in with an empty mind and act purely on instinct. It cannot see a choice you have not made.', 'You cannot stop yourself thinking ahead.'],
          ['Flip a coin for every move', 'smarts', 10, 'Heads, left. Tails, right. It cannot predict a coin.', 'It can predict a coin.'],
          ['Walk in and wait', 'strength', 10, 'You walk in and stand there. It waits too. Eventually it gets bored and attacks.', 'It never gets bored of watching you.'],
        ],
      },
      {
        bg: 'bureau', pose: 'attack',
        text: 'It comes at you, dancing, dodging every attack a second before you make it. Every move you make, it already saw. It is laughing so hard it can barely stand.\n\n"Left!" it shouts, and you go left. "Duck!" it shouts, and you duck into its fist.',
        opts: [
          ['Make a choice you would never make', 'smarts', 15, 'You do something so stupid even you did not see it coming. Neither did it.', 'It saw that too.'],
          ['Attack faster than the future', 'strength', 20, 'You strike so fast that knowing about it does not help.', 'Knowing is enough.'],
          ['Retreat', 'flee', 0, 'You retreat. It lets you go, still laughing.', 'It predicted the retreat and tripped you on the way out.'],
        ],
      },
      {
        bg: 'bureau', pose: 'attack',
        text: 'It stops laughing. For the first time, it looks at your future and sees nothing at all.\n\n"Oh," it says quietly. "Oh. I did not see this part."',
        opts: [
          ['Strike now', 'strength', 20, 'You strike into the future it could not see.', 'It sees one more second.'],
          ['Tell it what happens next', 'resolve', 20, 'You tell it exactly how it ends. For once, it believes someone else\'s prediction.', 'It does not believe you.'],
          ['Do the unthinkable', 'smarts', 20, 'You do something no future could contain.', 'Every future contains it.'],
        ],
      },
    ],
    win: 'It falls with a strange smile, as if it finally saw something it liked. The sealed room is silent. The Future Devil will not return in your lifetime, so for the rest of your life, the future is simply unknown.',
    loss: '"I told you," it says, already dancing away. "I told you how it ends."',
    ambush: 'A voice in your head shouts, "You are about to be attacked!" Then you are.',
  },
];
