import type { DevilStory } from './types';

/**
 * Canon devils, part A. Original scenes written for this game; these devils are never
 * drawn (the art layer shows a censor block in their place).
 */
export const CANON_A: DevilStory[] = [
  {
    key: 'fear.control',
    epithet: 'Born from humanity\'s fear of being controlled. It wants nothing less than to be obeyed.',
    lair: 'bureau',
    sighting: {
      text: 'You notice it slowly. The pigeons on the station roof all face the same direction. The commuters on the platform breathe in unison. A dog across the street sits, stands and sits again, exactly when the woman beside it lifts a finger.\n\nShe is ordinary in every way you can describe and terrifying in every way you cannot. When she turns her head toward you, a hundred strangers turn their heads with her. She smiles politely, as if you are a stray she has already decided to keep.',
      observe: ['Watch what she controls, and what she doesn\'t', 'You watch for an hour. Everything that obeys her has looked down on someone at least once. The proud bend first. Her hold is weakest on things that ask her for nothing.', 'You watch too long. Your own hand rises to wave at her, and you did not tell it to. You tear your eyes away, shaking.'],
      flee: ['Walk away without looking back', 'You force your legs to move one step at a time. Behind you, a hundred heads turn back to their own business.', 'Every crossing light turns red as you reach it. You get home three hours late with no memory of the trip.'],
      approach: ['Walk up to her', 'She tilts her head, pleased. "You came on your own. How rare. Most people need to be told."', 'Halfway there you realise you were already walking before you decided to. She was calling you. You stagger back.'],
    },
    voice: {
      greet: 'She sets a cup of tea in front of you that you do not remember ordering. "I can give you people. Not their money, not their bodies. Them, exactly as they are, doing exactly what you would like. Doesn\'t that sound restful? I will need {price}. Think of it as a leash that runs both ways."',
      accept: 'She takes your hand gently. For a moment you feel every heartbeat in the building as if they were strings tied to your fingers. Then the feeling settles somewhere behind your eyes, patient and permanent. "Good," she says. "Now you belong to someone."',
      haggleOk: 'You tell her you are not a dog. She studies you for a long moment, then laughs softly. "No. Not yet." The price drops. You get the feeling she is enjoying the game.',
      haggleBad: '"Negotiation implies we are equals," she says kindly, and your mouth closes on its own. The price rises while you sit there unable to speak.',
      refuse: 'She does not seem disappointed. "Then I will wait," she says, and leaves money for both teas. You find out later she paid for your rent as well. You do not know how.',
      sacrifice: 'You say a name. She nods as if writing it down. Somewhere in the city, a person stands up from their desk, walks to the roof, and keeps walking.',
    },
    hunt: [
      {
        bg: 'bureau', pose: 'hidden',
        text: 'The Bureau will not issue this bounty in writing. Your handler hands you a folder with no name on it and does not meet your eyes. "Nobody has come back," he says. "Nobody has even come back changed. They come back loyal."\n\nYou track her to a government building where everyone works late, quietly, with the same small smile. The security guards wave you through. That is the worst part. They were told to.',
        opts: [
          ['Go in owing her nothing', 'resolve', 5, 'You leave behind your phone, your badge and your name. A person who wants nothing is harder to hold. The guards\' eyes slide off you.', 'You cannot stop wanting to win. She feels the want and pulls on it like a thread. You lose a full minute standing in the lobby.'],
          ['Study who obeys her', 'smarts', 0, 'Everyone under her control once looked down on someone. You find the janitor nobody listens to. He is free, and he knows the back stairs.', 'The pattern is too subtle. While you think, three office workers quietly surround you.'],
          ['Cut the power to the building', 'strength', 5, 'The lights die. In the dark, a hundred puppets lose sight of their strings for a few heartbeats. You slip through.', 'The breaker room is guarded by a man who apologises as he breaks your wrist.'],
        ],
      },
      {
        bg: 'office', pose: 'attack',
        text: 'She is waiting in the top-floor office with her back to you, watering a plant. "You know," she says, "I could just ask you to kill yourself."\n\nShe does not. Instead the whole floor stands up at once: the clerks, the cleaners, a man in a wheelchair who should not be able to stand. They come at you without anger, like water filling a room.',
        opts: [
          ['Fight through the puppets without killing them', 'strength', 10, 'You break wrists and knees and nothing else, and climb a pile of groaning bodies toward her. She turns, genuinely surprised.', 'There are too many of them, and they do not feel pain. They pin you to the carpet.'],
          ['Make her give an order she can\'t take back', 'smarts', 10, 'You make yourself the only thing in the room worth controlling. She focuses on you, and the puppets go slack for a breath.', 'She sees the trap and smiles. "Clever," she says, and everyone hits harder.'],
          ['Throw yourself out the window', 'flee', 0, 'You go through the glass and land on a lower roof with a broken ankle. She lets you go. You are not sure that was mercy.', 'She tells you to stop. You stop halfway out the window. The fall is still long enough to hurt.'],
        ],
      },
      {
        bg: 'office', pose: 'attack',
        text: 'For one second she is within reach. You can feel her trying to grip your mind, a polite and immovable pressure, like a hand resting on the back of your neck.\n\nShe says your name softly, the way your mother used to. Every part of you wants to kneel.',
        opts: [
          ['Strike before she finishes the word', 'strength', 15, 'You do not let her finish. Your blade is already moving.', 'You are not fast enough. Nobody is.'],
          ['Hold on to the one thing she can\'t take', 'resolve', 15, 'You think of the person you love most and refuse to let that love belong to anyone else. Her grip slips.', 'She takes even that, gently, and gives it back as an order.'],
          ['Turn her puppets against her', 'smarts', 15, 'You break the chain of command for an instant and a puppet\'s hand lands on her shoulder. In that moment of confusion, you strike.', 'The puppets have never disobeyed her, and they are not going to start now.'],
        ],
      },
    ],
    win: 'She falls without a sound. Across the city, people stop mid-step and look around in confusion, as if waking from a dream they cannot remember. Some cry. Some laugh. The plant in her office keeps growing. Somewhere far away, a devil that has always existed is suddenly, briefly, afraid. The Control Devil will not come back in your lifetime.',
    loss: 'You wake up at a desk in a quiet office, filing papers. You are happy. You have never been so happy. You do not remember why you came here, and you will never want to leave.',
    ambush: 'A stranger on the train hands you a note. It reads: "Get off at the next stop." You do, and so does everyone else in the carriage. They form a polite circle around you on the platform. Behind them, she is waiting.',
  },
  {
    key: 'fear.war',
    epithet: 'Born from the fear of war itself. It can turn anything it owns into a weapon.',
    lair: 'ruins',
    sighting: {
      text: 'The sky over the industrial district turns the colour of rust. Car alarms go off in a wave. On the rooftop of a burned-out school stands a figure in a long dark coat, holding a schoolbag as if it were a rifle. Every object around it, a bicycle, a vending machine, a lamppost, looks a little sharper and a little more like a weapon.\n\nIt looks down at the city the way a general looks at a map.',
      observe: ['Watch how it makes weapons', 'It touches an object, names it as its own, and twists it into a weapon. The more it values the thing, the stronger the weapon. It cannot weaponise what it does not own.', 'It notices you. For one horrible second it considers whether you are an object it could own.'],
      flee: ['Get out of its sightline', 'You duck into a subway entrance. Above you, a lamppost becomes a spear and impales an empty car.', 'Shrapnel from a weaponised bicycle catches your shoulder as you run.'],
      approach: ['Climb up to it', 'It turns. "You are not afraid of me," it says, surprised. "Good. Soldiers who are afraid make poor weapons."', 'The stairwell door becomes a blade the moment you touch it.'],
    },
    voice: {
      greet: 'It sits on an overturned desk with its rifle-shaped schoolbag across its knees. "I need soldiers. You need power. I can turn whatever you love into a weapon that never misses. I will take {price}. War is never free."',
      accept: 'It touches your forehead with two fingers like a salute. You look at your own hands and understand, horribly, how easily they could become weapons. You look at everything that way now.',
      haggleOk: 'You point out that a soldier with nothing left to lose is useless to a general. It considers this like a tactical briefing, then lowers its demand.',
      haggleBad: '"I do not bargain with conscripts," it says. Your own pen becomes a knife in your hand and cuts your palm. The price goes up.',
      refuse: 'It shrugs, a soldier\'s shrug. "Then you are a civilian. Civilians die first." It does not threaten you. It is just telling you how it works.',
      sacrifice: 'You give it a name. It nods once, like taking an order. That person\'s favourite object becomes the weapon that kills them.',
    },
    hunt: [
      {
        bg: 'ruins', pose: 'hidden',
        text: 'Three Bureau squads went after it and you have their dog tags in your pocket, returned by mail with a short note: "Thank you for the weapons."\n\nThe old school is a fortress now. The playground equipment has become artillery. The swings are scythes. Every brick within a block hums with borrowed violence, waiting to be thrown.',
        opts: [
          ['Strip yourself of everything you value', 'resolve', 5, 'You leave behind every object you care about. Nothing you carry can be turned against you. You walk into the yard holding a plain stick.', 'You keep your lucky charm. Halfway across the yard it becomes a blade at your throat.'],
          ['Map its armoury from a distance', 'smarts', 0, 'Through binoculars you mark every weaponised object. There is a gap behind the gym where it has claimed nothing.', 'The binoculars are yours, and you value them. They become a weapon and break your nose.'],
          ['Charge before it notices', 'strength', 10, 'You sprint across the yard while the artillery is still turning to track you.', 'The swing-scythes come around faster than you can run.'],
        ],
      },
      {
        bg: 'ruins', pose: 'attack',
        text: 'It meets you in the gymnasium. The basketball hoops are cannons and the bleachers are a single folded blade the length of a train car. "You came without weapons," it says. "That is either brave or stupid."\n\nIt raises the schoolbag. The bag is the thing it values most. The shot it fires is the size of a building.',
        opts: [
          ['Dive under the shot', 'strength', 10, 'The blast tears the roof off the gym. You come up out of the rubble already running at it.', 'The shockwave alone breaks three of your ribs.'],
          ['Make it waste its best weapon', 'smarts', 10, 'You bait it into firing at a decoy. When the smoke clears, the bag is empty. It has nothing it values left to use.', 'It does not fall for the decoy. It never falls for decoys.'],
          ['Retreat through the gap you found', 'flee', 0, 'You crawl through the gap behind the gym and run until the artillery stops firing.', 'The gap is not a gap any more. It turned the wall into a weapon too.'],
        ],
      },
      {
        bg: 'ruins', pose: 'attack',
        text: 'Its coat is torn and it is breathing hard. For the first time it looks less like a general and more like a soldier who has been fighting for a very long time.\n\n"Everything becomes a weapon in the end," it says, and reaches for the one thing it has left to value: itself.',
        opts: [
          ['Strike before it turns itself into a weapon', 'strength', 15, 'You close the gap in a heartbeat and bring your blade down.', 'It finishes the transformation first.'],
          ['Ask it what it was fighting for', 'resolve', 15, 'The question lands like a bullet. It hesitates. A soldier who hesitates is already dead.', 'It does not answer. War never answers.'],
          ['Turn one of its own weapons against it', 'smarts', 15, 'You grab a weaponised lamppost it forgot it owned and drive it home.', 'Its weapons only obey their owner.'],
        ],
      },
    ],
    win: 'It falls among its broken weapons. One by one, the swings, the hoops and the lampposts go back to being ordinary objects. For a moment the city is quieter than it has been in years. The War Devil will not return while you live, but people will always find new reasons to be afraid of war.',
    loss: 'It looks down at you with something like respect. "You would have made a fine weapon," it says. Then it makes you one.',
    ambush: 'Your umbrella is sharper than it should be. Your keys are sharper. Your phone is humming like a live grenade. Someone very close has claimed everything you own.',
  },
  {
    key: 'fear.chainsaw',
    epithet: 'The devil other devils fear. Whatever it devours, it erases from the world.',
    lair: 'void',
    sighting: {
      text: 'You hear it before you see it: an engine, revving somewhere in the dark under the overpass. It is the sound of a chainsaw, but deeper, older, like something that has been running since before the first city was built.\n\nThree devils come running past you out of the dark, howling. They are not hunting. They are fleeing. Whatever is under that overpass, the devils are afraid of it.',
      observe: ['Stay still and watch the dark', 'For a moment a shape moves in the dark, all teeth and blades. It only goes after devils. You are not what it wants. Not tonight.', 'The engine sound gets inside your skull. Your nose bleeds and you lose an hour.'],
      flee: ['Follow the fleeing devils away', 'You run with the devils. None of them even look at you. Tonight there is only one thing worth running from.', 'The fleeing devils trample you.'],
      approach: ['Walk into the dark', 'The engine stops. In the silence something sniffs at you, curious, almost doglike. A low voice rumbles: "You smell like someone who wants something."', 'The engine roars once, right beside your ear. You do not remember running, but you are three blocks away.'],
    },
    voice: {
      greet: 'The engine idles in the dark like a purring cat. A voice says, "I do not need anything. I have eaten things you will never know existed. But you are interesting. Give me {price}, and you will have a piece of the thing every devil fears."',
      accept: 'Something small and warm presses against your chest, and you hear an engine catch, very faintly, somewhere inside your ribs. When you close your eyes, you see blades.',
      haggleOk: 'You do not flinch at the engine. It seems to find this funny. The revving turns into something like a laugh, and the price comes down.',
      haggleBad: 'You hesitate. The engine roars. You feel teeth graze your collarbone, gently, like a warning. The price goes up.',
      refuse: 'The engine winds down. "Suit yourself," the voice says. "Most people would kill for this." Then it is gone, and the devils come back to the overpass.',
      sacrifice: 'You speak a name. The engine roars, and in the morning nobody remembers that person existed. Not even you. You only know that you gave it someone.',
    },
    hunt: [
      {
        bg: 'void', pose: 'hidden',
        text: 'No one has ever posted a bounty on it. No one would dare. You are here because a devil you were hunting begged you to kill it instead, in exchange for its own life.\n\nThe underpass is silent. The walls are covered in claw marks from devils who tried to claw their way out. You step over the remains of something that was once very powerful.',
        opts: [
          ['Wait for the engine to start', 'resolve', 10, 'You wait in silence for hours. When the engine finally catches, you know exactly where it is.', 'The waiting breaks your nerve before the engine starts.'],
          ['Bait it with a captured devil', 'smarts', 5, 'You release a small devil into the dark. The engine roars and charges, and for once you know which way it is coming from.', 'The small devil escapes and the engine comes for you instead.'],
          ['Walk straight in', 'strength', 15, 'You walk in with your weapon raised. You never know if it respects courage or just finds it amusing.', 'There is no straight line in that dark. You walk in circles.'],
        ],
      },
      {
        bg: 'void', pose: 'attack',
        text: 'It comes out of the dark fast, a blur of blades and teeth with an engine screaming at its heart. It is not angry. It hunts the way a chainsaw cuts: completely, without hesitation.\n\nWhere its blades pass, the concrete does not break. It simply stops being there.',
        opts: [
          ['Block with everything you have', 'strength', 15, 'Your weapon screams against the chain, but it holds, barely.', 'Your weapon simply stops existing where the chain touches it.'],
          ['Keep moving; never be where it cuts', 'smarts', 15, 'You dance through the dark, always a step ahead of the blades.', 'It was a step ahead of you the whole time.'],
          ['Run, and live', 'flee', 0, 'You run, and somehow it lets you go. Maybe it was never really hunting you.', 'You run, but a blade grazes your back.'],
        ],
      },
      {
        bg: 'void', pose: 'attack',
        text: 'The engine sputters. For the first time in centuries, it is hurt. It crouches in front of you, chains rattling, and you see its heart: a small, ordinary-looking engine, pulsing like something alive.\n\nIf you destroy it, you will be the first. If you fail, nobody will ever know you existed.',
        opts: [
          ['Rip out the engine', 'strength', 20, 'You plunge your hand into the machinery and pull.', 'The chain catches your arm.'],
          ['Choke the engine with your blood', 'resolve', 20, 'You press your bleeding hand into the intake until it coughs and stalls.', 'It drinks your blood and runs faster.'],
          ['Find the off switch', 'smarts', 20, 'Every engine has one. You find it.', 'This one does not.'],
        ],
      },
    ],
    win: 'The engine stops. The silence that follows is the loudest thing you have ever heard. Across the city, devils lift their heads, sensing that something which hunted them for an age is gone. You are the most famous person in hell. The Chainsaw Devil will not come back in your lifetime.',
    loss: 'The engine roars one last time. Then there is nothing. Your name, your face, your photographs, the memory of you in everyone who knew you: all of it is gone. It is as if you were never born.',
    ambush: 'An engine revs in the alley behind you. The sound is wrong, too deep, too old. All around you, devils you never knew were there start screaming and running.',
  },
  {
    key: 'fear.gun',
    epithet: 'Born from one of humanity\'s greatest fears. Its arrival is counted in seconds and casualties.',
    lair: 'street_night',
    sighting: {
      text: 'It happens in a heartbeat. A low thunder rolls across the bay, and an entire street of windows explodes inward at once. When the sirens start you hear the radio announcer reading a number, and the number keeps going up.\n\nThrough the smoke you see something passing over the rooftops at impossible speed. It is no larger than a man, but where it goes, people simply fall.',
      observe: ['Count the seconds between shots', 'It moves in bursts. Between bursts there are three seconds when it has to reload. Three seconds is a lifetime.', 'You count. You lose count. People around you keep falling.'],
      flee: ['Get flat and stay flat', 'You lie on the pavement behind a car until the thunder moves away. Every window on the street is gone.', 'A stray round tears through the car you are hiding behind.'],
      approach: ['Stand up in the open', 'The thunder stops. Something lands on the car roof next to you. It does not speak. It just aims, and waits to see what you will do.', 'Standing up is a mistake. You are lucky the bullet only grazes you.'],
    },
    voice: {
      greet: 'The muzzle of something enormous presses gently against your forehead. A voice like a cocked hammer says: "Everyone wants a gun. I can give you the one they all fear. The cost is {price}, and the safety is always off."',
      accept: 'There is a sound like a shot fired into your chest. You look down. There is no wound, but you can feel a trigger somewhere behind your heart.',
      haggleOk: 'You stare straight down the barrel without blinking. The gun lowers a fraction. "Respect," it says, and lowers the price.',
      haggleBad: 'A round is fired a centimetre from your ear. You are deaf for a week. The price goes up.',
      refuse: 'The barrel lifts from your forehead. "Then get out of the line of fire," it says. You do. Fast.',
      sacrifice: 'You give it a name. Across the city, a single shot is fired. Nobody ever finds the shooter.',
    },
    hunt: [
      {
        bg: 'street_night', pose: 'hidden',
        text: 'Every Bureau office in the country has a file on it, and every file ends the same way: a casualty count, rounded to the nearest hundred. Your file is the thinnest. You are not supposed to survive long enough to add to it.\n\nThe street where it was last seen is silent. The parked cars are full of holes. A stray cat licks its paw on a bullet-riddled bench.',
        opts: [
          ['Learn its reload rhythm', 'smarts', 5, 'Three seconds. Always three seconds. You plan every step of your approach around that gap.', 'The rhythm changes. It knows you are counting.'],
          ['Move from cover to cover', 'strength', 5, 'You sprint from car to car through the silent street, unseen.', 'A shot punches through a car door into your leg.'],
          ['Draw its fire with a decoy', 'resolve', 10, 'You send a decoy running. The thunder roars after it while you slip through.', 'The decoy is not convincing. The thunder roars after you.'],
        ],
      },
      {
        bg: 'street_night', pose: 'attack',
        text: 'It finds you. The thunder comes down the street like a wall, shredding everything it touches. You have heard the word "firepower" all your life. This is what it actually means.\n\nYou have three seconds before the next burst.',
        opts: [
          ['Use the three seconds to close in', 'strength', 15, 'One second. Two. You are inside its guard before the third.', 'You only get two seconds this time.'],
          ['Throw something into the barrel', 'smarts', 15, 'You jam a steel pipe into the barrel as it reloads. The next shot backfires.', 'It reloads faster than you throw.'],
          ['Get out of the kill zone', 'flee', 0, 'You dive through a shop window and keep crawling until the thunder fades.', 'You get out with a bullet in your shoulder.'],
        ],
      },
      {
        bg: 'street_night', pose: 'attack',
        text: 'Its barrel is cracked and smoking. It is still aiming at you. It is always aiming at someone.\n\nYou can see its heart now, glowing red in the chamber like a round waiting to be fired.',
        opts: [
          ['Pull the round from the chamber', 'strength', 20, 'You reach into the hot metal and wrench the heart free.', 'The round fires first.'],
          ['Make it fire at itself', 'smarts', 20, 'You bend the cracked barrel back toward its own body just as it fires.', 'It sees what you are doing.'],
          ['Stand in front of the barrel and endure', 'resolve', 20, 'You take the shot and keep coming.', 'Nobody can take that shot.'],
        ],
      },
    ],
    win: 'The thunder stops forever. The radio stops counting. The whole city seems to exhale, and for the first time in years people walk down the street without flinching at loud noises. The Gun Devil will not return while you live. Your name goes into every file in the country.',
    loss: 'You become a number on the radio, read out between two other numbers.',
    ambush: 'A low thunder rolls across the city. Then the windows of the café explode inward, and everyone around you starts falling.',
  },
];
