/**
 * What every contract leaves behind. A mark lingers for the whole contract (canon devils:
 * forever): echo lines bleed into other scenes, you can call on the devil's power in a
 * fight at a price, and the devil comes back with demands. Temperament decides which
 * personalities it resonates with.
 */
import type { MentalTrait } from '../core/types';
import { MINOR_MARKS } from './devils/minor';
import { NEW_CANON } from './devils/canonAll';
import { canonMark } from './devils/canonSpec';

export interface MarkStory {
  temper: MentalTrait;
  name: string;
  burden: string;
  echoes: [string, string];
  power: [label: string, text: string];
  demand: { text: string; comply: [label: string, text: string]; refuse: [label: string, ok: string, bad: string] };
}

export const MARKS: Record<string, MarkStory> = {
  ...MINOR_MARKS,
  ...Object.fromEntries(NEW_CANON.map((c) => [c.key, canonMark(c)])),
  // ---------------- original devils ----------------
  'fear.vending': {
    temper: 'cunning', name: 'The Coin Debt',
    burden: 'Every machine you pass hums at you. Something in you counts coins it never gets to keep.',
    echoes: ['Somewhere nearby, a vending machine clicks as you pass. It knows your name.', 'You find a warm coin in your pocket that you never put there.'],
    power: ['Call the Vending Machine Devil', 'A barrage of steel cans screams out of nowhere and batters your enemy. Afterwards, your wallet is lighter.'],
    demand: { text: 'At 2 a.m. every vending machine on your street lights up at once. The display reads: PAYMENT OVERDUE.', comply: ['Feed it what it wants', 'You empty your wallet into the slot, coin after coin, until it purrs.'], refuse: ['Unplug them all', 'You pull every plug on the street. The silence is wonderful.', 'The last machine bites your hand as you reach for the plug.'] },
  },
  'fear.umbrella': {
    temper: 'shy', name: 'The Shared Shade',
    burden: 'It always rains a little where you stand. Strangers feel the urge to step under your umbrella.',
    echoes: ['It starts to drizzle, only on you.', 'A wet black umbrella leans against your door when you get home.'],
    power: ['Open the Umbrella Devil', 'A black canopy snaps open around you, and the rain inside it becomes a hundred blades.'],
    demand: { text: 'Someone keeps leaving wet footprints in your apartment. One leg. Hop, hop, hop. It wants company.', comply: ['Walk with it in the rain', 'You spend a whole night walking in the downpour under its canopy. You catch a cold. It seems happy.'], refuse: ['Leave it out in the rain', 'You lock the door. It sulks outside your window until dawn, then goes.', 'It lashes its tongue across your face through the letterbox.'] },
  },
  'fear.hounds': {
    temper: 'loyal', name: 'The Leash of Teeth',
    burden: 'You smell fear on people now. Dogs bow their heads when you pass, and they will not stop following you.',
    echoes: ['Every dog on the street stops to watch you go by.', 'You catch the scent of someone\'s fear before they speak.'],
    power: ['Unleash the Hound Devil', 'Nine legs and one huge mouth burst out of your shadow and drag your enemy down.'],
    demand: { text: 'The hound sits on your doorstep, all nine legs folded. It is hungry, and it wants you to feed it something that runs.', comply: ['Hunt with it', 'You run with it through the night. In the morning there is blood on your shoes and you do not ask whose.'], refuse: ['Tell it to sit', 'It sits. It whines. It obeys, this time.', 'It does not sit. It bites.'] },
  },
  'fear.needles': {
    temper: 'calm', name: 'The Numbing',
    burden: 'Pain reaches you late and dull. You do not always notice when you are badly hurt.',
    echoes: ['You realise your hand is bleeding. You did not feel it.', 'The smell of antiseptic follows you everywhere.'],
    power: ['Call the Needle Devil', 'A hundred syringes rain down on your enemy and empty themselves into it.'],
    demand: { text: 'You wake with a fresh needle mark in your arm. A note on the pillow: Follow-up appointment. Tonight.', comply: ['Keep the appointment', 'She draws blood until your vision greys. "Good patient," she says.'], refuse: ['Skip it', 'You stay away from hospitals for a month. Nothing happens.', 'She finds you anyway. The injection is not gentle.'] },
  },
  'fear.elevator': {
    temper: 'cold', name: 'The Shaft',
    burden: 'Small rooms close in on you. Every elevator you enter waits a moment too long before the doors open.',
    echoes: ['The lift stops between floors for a few seconds, then carries on. Just reminding you.', 'You catch yourself counting floors in your sleep.'],
    power: ['Call the Elevator Devil', 'The floor drops away under your enemy and a car of grinding steel swallows it.'],
    demand: { text: 'Every lift in your building arrives at your floor at 3 a.m., doors open, waiting. It wants a passenger.', comply: ['Bring it a passenger', 'You ride down with it into the dark for an hour. When you come back up, you are not sure you are on the right floor.'], refuse: ['Take the stairs forever', 'You take the stairs for a year. Your legs have never been stronger.', 'One night the stairwell door opens into the shaft.'] },
  },
  'fear.ringing': {
    temper: 'shy', name: 'The Ringing',
    burden: 'A high note never leaves your ears. You can hear lies now, like a wrong note in a song.',
    echoes: ['The ringing in your ears spikes when someone lies to you.', 'In total silence, you hear a bell toll once, far away.'],
    power: ['Ring the Ringing Devil\'s bell', 'A single toll cracks the air and your enemy staggers, bleeding from its ears.'],
    demand: { text: 'The ringing will not stop. It is calling you to the shrine. It wants silence, and someone else\'s hearing.', comply: ['Go to the shrine', 'You sit in absolute silence for a night while it listens to your heartbeat. You come back with ringing so loud you cry.'], refuse: ['Drown it out', 'You play music so loud the neighbours call the police. It works.', 'Nothing drowns it out. Your nose bleeds for a day.'] },
  },
  'fear.vertigo': {
    temper: 'reckless', name: 'The Edge',
    burden: 'You love heights now. Too much. On every rooftop, a voice suggests you take one more step.',
    echoes: ['You find yourself standing at the edge of the station platform without remembering walking there.', 'High places feel like home. That is what scares you.'],
    power: ['Call the Vertigo Devil', 'The world tilts, and your enemy slides helplessly toward a drop only it can see.'],
    demand: { text: 'A long, thin figure waits for you on the roof every night this week, waving.', comply: ['Walk the railing with it', 'You walk the railing of a forty-storey roof with it all night. You do not fall. You almost wish you had.'], refuse: ['Stay on the ground', 'You avoid every roof in the city. It loses interest.', 'You trip on the stairs and fall far further than the stairs go.'] },
  },
  'fear.drowning': {
    temper: 'kind', name: 'The Tide in Your Lungs',
    burden: 'You can breathe underwater, and the water knows you. Rivers sing to you at night.',
    echoes: ['Your glass of water ripples when you look at it.', 'You hear a woman singing under the bathwater.'],
    power: ['Call the Drowning Devil', 'Black water rises from nowhere and closes over your enemy\'s head.'],
    demand: { text: 'Your bath fills itself with black water. Long hair floats on the surface. She wants you to visit.', comply: ['Go down to the river', 'You walk into the river and lie on the bottom for an hour while she strokes your hair. You come up cold to the bone.'], refuse: ['Drain the bath', 'You pull the plug. The singing fades.', 'Hands pull at your ankles until you are under.'] },
  },
  'fear.last_train': {
    temper: 'calm', name: 'The Punched Ticket',
    burden: 'You are never late. You also hear a train in the walls at 1:13 every night.',
    echoes: ['Somewhere far beneath the street, a train sounds its horn at 1:13.', 'You check your watch. Again. You can never stop checking it.'],
    power: ['Call the Last Train Devil', 'Headlights blaze out of nowhere and a train with a face runs your enemy down.'],
    demand: { text: 'The 1:13 stops outside your window. Literally outside. The conductor is waiting for you to board.', comply: ['Ride it one stop', 'You ride one stop. It takes a whole night. The other passengers never move.'], refuse: ['Close the curtains', 'You close the curtains and wait. The horn sounds once, disappointed.', 'The doors open in your bedroom wall.'] },
  },
  'fear.mirror': {
    temper: 'cunning', name: 'The Late Reflection',
    burden: 'Your reflection moves half a second late. Sometimes it moves when you do not.',
    echoes: ['Your reflection in the window smiles a moment after you stop.', 'You have started covering mirrors without thinking about it.'],
    power: ['Call the Mirror Devil', 'A copy of you steps out of the nearest glass and fights beside you, exactly as well as you.'],
    demand: { text: 'Your reflection taps on the glass from the inside. It wants to come out for a day and be you.', comply: ['Let it out for a day', 'You sit inside the mirror for a day. When you come back, your friends say you were charming. You do not like that.'], refuse: ['Break the mirror', 'You smash it. Seven years of bad luck seems a fair trade.', 'Every shard shows it laughing.'] },
  },
  'fear.ember': {
    temper: 'violent', name: 'The Coal in Your Palm',
    burden: 'You run hot. Paper browns at your touch, and when you are angry, things begin to smoke.',
    echoes: ['The edges of the page you are reading curl and brown.', 'You smell smoke, and realise it is coming from your own hands.'],
    power: ['Call the Ember Devil', 'Fire pours out of your palm and engulfs your enemy. Your hand blisters.'],
    demand: { text: 'Something wants to burn. The coal in your palm glows brighter every day until you give it fuel.', comply: ['Burn something you love', 'You burn your old photographs one by one. The coal settles, satisfied.'], refuse: ['Plunge your hand in ice', 'You keep your hand in an ice bucket for a night. The coal dims.', 'Your apartment catches fire while you sleep.'] },
  },
  'fear.plague': {
    temper: 'cold', name: 'The Grey Breath',
    burden: 'You never fall ill. People near you sometimes do.',
    echoes: ['Someone near you coughs, and does not stop.', 'You notice grey dust on your windowsill every morning.'],
    power: ['Breathe the Plague Devil\'s spores', 'You exhale a grey cloud. Your enemy chokes and withers.'],
    demand: { text: 'A grey moth lands on your shoulder. It wants you to visit a crowded place and breathe.', comply: ['Go to the station at rush hour', 'You stand in the crowd and breathe. Hospital admissions rise that week. You try not to think about it.'], refuse: ['Stay home', 'You quarantine yourself for a month. The moth leaves.', 'The moth lays eggs in your lungs. You cough for weeks.'] },
  },
  'fear.tremor': {
    temper: 'calm', name: 'The Bedrock',
    burden: 'You are impossible to knock down, and the ground hums under your feet. Buildings creak when you are angry.',
    echoes: ['The teacups rattle when you raise your voice.', 'Cracks run up the wall behind you when you are upset.'],
    power: ['Call the Tremor Devil', 'The ground splits beneath your enemy and swallows it to the waist.'],
    demand: { text: 'The earth is restless. It wants you to stand somewhere crowded and let it shake.', comply: ['Let it shake', 'A minor quake rattles the district. Nobody is killed. This time.'], refuse: ['Hold it still', 'You stand rooted all night, holding the ground still with everything you have.', 'A building collapses two streets from your home.'] },
  },
  'fear.air_raid': {
    temper: 'bold', name: 'The Siren',
    burden: 'You hear distant sirens nobody else hears. Planes overhead make your heart pound.',
    echoes: ['A siren wails somewhere at the edge of hearing.', 'You flinch at the shadow of a passing plane.'],
    power: ['Call the Air Raid Devil', 'A whistle from the sky, then a blast that levels everything around your enemy.'],
    demand: { text: 'The sirens will not stop. It wants a target. It wants you to name one.', comply: ['Name an empty building', 'You name a condemned warehouse. It burns all night. No one dies.'], refuse: ['Name nothing', 'You refuse. The sirens go quiet, sullen.', 'It picks a target for you.'] },
  },
  'fear.grave': {
    temper: 'kind', name: 'The Unwritten Stone',
    burden: 'Your name was scraped off a gravestone. Now you notice how many graves you walk past every day.',
    echoes: ['You pass a graveyard and every stone seems to lean toward you.', 'Soil keeps appearing in your shoes.'],
    power: ['Call the Grave Devil', 'Hands burst from the ground and drag your enemy down into the earth.'],
    demand: { text: 'A fresh grave has been dug outside your building. It is empty. It is your size.', comply: ['Lie in it for one night', 'You lie in the grave until dawn while soil falls softly on your face. You climb out shaking.'], refuse: ['Fill it in', 'You fill in the grave. It stays filled.', 'You wake up in it.'] },
  },
  'fear.blackout': {
    temper: 'shy', name: 'The Dark Eyes',
    burden: 'You see perfectly in the dark. Bright light hurts, and lamps flicker when you walk under them.',
    echoes: ['The streetlight above you flickers and dies as you pass beneath it.', 'You realise you have been sitting in the dark for hours without noticing.'],
    power: ['Call the Blackout Devil', 'Every light dies. In the dark, only you can see.'],
    demand: { text: 'The lights in your building go out one by one. It wants you to keep them off. All of them. Forever.', comply: ['Live in the dark for a month', 'You live in darkness for a month. You see everything. You are never quite warm again.'], refuse: ['Turn every light on', 'You flood the apartment with light. It retreats, hissing.', 'The bulbs explode all at once.'] },
  },

  // ---------------- canon devils ----------------
  'fear.control': {
    temper: 'cold', name: 'The Leash',
    burden: 'You belong to someone now. You can command people, but there is always a hand on the back of your neck, and sometimes she decides for you.',
    echoes: ['You feel a gentle hand on the back of your neck. Nobody is there.', 'Strangers on the train turn their heads toward you all at once, then away.'],
    power: ['Pull on the Leash', 'Every living thing nearby turns on your enemy at once, without hesitation, without fear.'],
    demand: { text: 'She sits across from you at breakfast as if she has always lived there. "I need you to do something for me," she says pleasantly.', comply: ['Do as she says', 'You do it. You do not remember deciding to.'], refuse: ['Refuse her', 'For one shining second, you say no. She smiles, impressed. "Good dog," she says, and lets it go.', 'You open your mouth to refuse and hear yourself agree.'] },
  },
  'fear.war': {
    temper: 'bold', name: 'The Armoury of the Heart',
    burden: 'Everything you love can become a weapon. You look at people you care about and see how they could be used.',
    echoes: ['You look at your partner\'s favourite mug and see exactly how it could become a blade.', 'In crowds, you count exits and weapons without meaning to.'],
    power: ['Make a weapon of something you love', 'You name something you love as your own, and it becomes a weapon that never misses. You do not get it back.'],
    demand: { text: 'War needs soldiers. A letter arrives with no stamp: report to the front at midnight.', comply: ['Report for duty', 'You fight in a battle the news never reports. You come home with someone else\'s blood on you.'], refuse: ['Desert', 'You burn the letter. War shrugs. There are always more soldiers.', 'Deserters are shot. It only wounds you.'] },
  },
  'fear.chainsaw': {
    temper: 'loyal', name: 'The Engine in Your Chest',
    burden: 'Devils fear you. Some flee at your scent; some hunt you for the honour of trying. An engine idles inside your ribs.',
    echoes: ['A faint engine purrs somewhere inside your chest.', 'A small devil sees you across the street and runs screaming.'],
    power: ['Pull the cord', 'Your chest roars like an engine, and blades tear out of you and into your enemy.'],
    demand: { text: 'The engine in your chest coughs. It is hungry. It wants devils, and it wants them soon.', comply: ['Hunt devils with it', 'You hunt all night. You eat nothing human, but you do not remember what you ate.'], refuse: ['Starve it', 'You starve the engine for a month. It sulks, but it lets you live.', 'The engine starts on its own, and you wake up surrounded by wreckage.'] },
  },
  'fear.gun': {
    temper: 'cruel', name: 'The Target',
    burden: 'Everyone wants what you have. Rogue hunters, governments and devils all have your name on a list.',
    echoes: ['A red dot crosses the wall behind you, then is gone.', 'You sit facing the door. Always.'],
    power: ['Fire the Gun Devil', 'A thunderclap, and a hole the size of a doorway opens in your enemy.'],
    demand: { text: 'The trigger behind your heart itches. It wants to be pulled at something that matters.', comply: ['Pull it', 'A single shot echoes across the city. You read about it in the morning.'], refuse: ['Keep the safety on', 'You keep your finger off the trigger for a month. The itch fades.', 'It fires anyway.'] },
  },
  'fear.darkness': {
    temper: 'calm', name: 'The First Dark',
    burden: 'Daylight feels thin. The dark is home now, and something vast in it remembers your name.',
    echoes: ['The shadows in the room seem deeper than the light allows.', 'Sunlight on your skin feels like a stranger\'s hand.'],
    power: ['Call the primal dark', 'The world goes black. Somewhere in that black, your enemy screams and loses its arms.'],
    demand: { text: 'The dark wants you back. You blink, and you are standing among the people in white.', comply: ['Stand with them for a night', 'You stand perfectly still among the white figures until dawn. You come back with one less memory.'], refuse: ['Walk out toward the light', 'You walk toward a light you cannot see, and somehow, find it.', 'The dark keeps a piece of you.'] },
  },
  'fear.death': {
    temper: 'kind', name: 'The Cold Kiss',
    burden: 'You can feel how long everyone around you has left. Flowers wilt when you hold them.',
    echoes: ['The flowers on the table wilt as you sit down.', 'You can feel how many years the person beside you has left. It is not many.'],
    power: ['Lay Death\'s hand on it', 'You touch your enemy, and for a moment it understands that it will end.'],
    demand: { text: 'She asks you to help her collect someone. Someone you know.', comply: ['Sit with them at the end', 'You hold their hand while she takes them. It is gentle. You will never forget it.'], refuse: ['Beg for their life', 'She hesitates, then grants a little more time. "Only for you," she says.', 'She takes them anyway, and two others for your defiance.'] },
  },
  'fear.famine': {
    temper: 'cruel', name: 'The Ash on Your Tongue',
    burden: 'You are never hungry and never full. Food tastes of ash, and people near you sometimes go hungry.',
    echoes: ['The meal in front of you tastes of nothing at all.', 'A child nearby asks why the shop shelves are empty.'],
    power: ['Starve it', 'Your enemy withers on the spot, ribs showing, too weak to lift its own claws.'],
    demand: { text: 'Famine wants a feast. It wants you to empty a district\'s shelves.', comply: ['Let it feed', 'Three districts go hungry for a week. You eat well. It tastes of ash.'], refuse: ['Feed the hungry instead', 'You spend your savings on food for the district. Famine is disgusted, and leaves.', 'The food rots in your hands.'] },
  },
  'fear.future': {
    temper: 'cheerful', name: 'The Eye That Sees Ahead',
    burden: 'You see a few seconds ahead. In every choice you can feel how it will go. Sometimes you see how you die.',
    echoes: ['For half a second you see what is about to happen. Then it happens.', 'A tiny voice in your eye is humming a song about your future.'],
    power: ['Look ahead', 'You see every move it will make before it makes it.'],
    demand: { text: 'The devil in your eye will not stop singing. It wants to tell you how you die.', comply: ['Listen', 'It tells you. In detail. You cannot unhear it.'], refuse: ['Close your eye', 'You keep your eye shut for a week. It sulks, silent.', 'It sings louder.'] },
  },
  'fear.fox': {
    temper: 'ambitious', name: 'The Bite',
    burden: 'The Fox comes when you call. It takes a bite every time, and it hates ugly faces.',
    echoes: ['You catch your reflection and wonder if your face is still acceptable to it.', 'A fox watches you from the end of the street.'],
    power: ['Call the Fox', 'A colossal fox head bursts from the air and snaps your enemy in half. It takes its payment from you, too.'],
    demand: { text: 'The Fox is bored. It wants you to bring it something pretty to admire. Or to eat.', comply: ['Bring it an offering', 'You bring it fried tofu and a mirror. It preens all night, pleased.'], refuse: ['Ignore it', 'It sulks in its shrine for a season.', 'It bites you to remind you who it is.'] },
  },
  'fear.ghost': {
    temper: 'shy', name: 'The Hands Inside',
    burden: 'You feel other people\'s fear like a cold draught. Ghostly hands rest on your shoulders when you are scared.',
    echoes: ['You feel the fear of the person behind you, cold on your neck.', 'A hand that is not yours squeezes your shoulder.'],
    power: ['Let the hands loose', 'Hands pour out of the walls and wrap around your enemy\'s throat.'],
    demand: { text: 'The hands want someone afraid. They keep reaching for your sleeping partner.', comply: ['Let them feed on a stranger\'s fear', 'You walk through a dark park until someone screams. The hands are satisfied.'], refuse: ['Be fearless for them', 'You sit calmly in the dark all night. The hands find nothing to hold.', 'They find your fear instead.'] },
  },
  'fear.angel': {
    temper: 'cold', name: 'The Touch of Years',
    burden: 'Anyone whose skin touches yours loses time. You have to be careful who you hold.',
    echoes: ['You pull your hand back before it brushes someone else\'s.', 'You wear gloves now, even in summer.'],
    power: ['Draw a sword of years', 'You pull a blade of stolen lifetimes from the light. It cuts through anything. It costs you, too.'],
    demand: { text: 'The angel wants to rest. It asks you to carry some of its years for a while.', comply: ['Carry them', 'You feel decades settle on your bones. You are tired in a way sleep does not touch.'], refuse: ['Refuse', 'It shrugs. "Fine." It is too tired to argue.', 'It touches you on the way out.'] },
  },
  'fear.curse': {
    temper: 'jealous', name: 'The Three Nails',
    burden: 'You can curse anyone you strike three times. The nails are hungry, and they whisper names.',
    echoes: ['You feel the cold weight of iron nails in your palm.', 'A nursery rhyme you never learned is stuck in your head.'],
    power: ['Drive the nails', 'One. Two. Three. Something enormous drives an iron spike through your enemy.'],
    demand: { text: 'The nails want a name. They want someone who wronged you.', comply: ['Give them a name', 'You whisper a name. Somewhere, someone clutches their chest.'], refuse: ['Give them nothing', 'The nails grow cold and quiet.', 'They choose a name for you.'] },
  },
};
