/**
 * Builds full devil stories (sighting, bargain voice, three-stage hunt, ambush) and
 * contract marks for the fifty minor devils, from each devil's own details.
 * Phrasing is picked per devil so no two read alike.
 */
import type { MentalTrait } from '../../core/types';
import { hashStr } from '../../content/hash';
import type { MarkStory } from '../marks';
import { MINOR_DEVILS, type MinorDevil } from './roster2';
import type { DevilStory, HuntStage } from './types';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const pick = <T,>(d: MinorDevil, salt: string, xs: T[]): T => xs[hashStr(d.key + salt) % xs.length];

/** How each temperament talks when it bargains. */
const VOICE: Record<MentalTrait, { greet: string; accept: string; ok: string; bad: string; refuse: string; sac: string }> = {
  shy: { greet: '{N} will not look at you directly. "I... I could help you," it whispers. "If you gave me {price}. Only if you want to."', accept: 'It touches your hand very briefly, as if afraid you will pull away. Something quiet settles inside you.', ok: 'You lower your voice to match its whisper. It relaxes, and asks for less.', bad: 'You raise your voice. It flinches, then its eyes harden. "More, then."', refuse: 'It shrinks back into itself and is gone. You feel strangely guilty.', sac: 'You whisper a name. It nods, very small, and slips away to find them.' },
  bold: { greet: '{N} plants itself in front of you. "I like you. Strong deals for strong people. My price is {price}. Take it or run."', accept: 'It grips your hand hard enough to bruise. Power floods up your arm.', ok: 'You hold its stare without blinking. It laughs, a big ugly laugh, and lowers its price.', bad: 'You hesitate. It sneers. "Weakness costs extra."', refuse: '"Coward," it says, almost fondly, and leaves.', sac: 'You name someone. It grins and goes hunting.' },
  kind: { greet: '{N} speaks gently, almost sadly. "You look so tired. Let me help. It will only cost {price}."', accept: 'It wraps you in something warm, like a blanket from your childhood. You feel safe. That is what frightens you.', ok: 'You tell it about your life, honestly. It is moved, and asks for less.', bad: 'You lie to it. It knows. "That hurts me," it says, and the price rises.', refuse: '"I understand," it says, and means it. That is worse.', sac: 'You offer it someone else. It looks at you with deep disappointment, then accepts.' },
  cruel: { greet: '{N} smiles with too many teeth. "Oh, I will enjoy this. Your price is {price}, and I want to watch you pay it."', accept: 'It laughs as the price is taken. You feel its pleasure like a hand on your throat, and then its power.', ok: 'You show it you can be cruel too. It respects that, and lowers the price.', bad: 'You beg. It loves begging. "More," it purrs.', refuse: '"Then I will find someone weaker," it says, and you know it will.', sac: 'You offer a name. It licks its lips. "Delightful."' },
  cunning: { greet: '{N} circles you, considering. "Let us be reasonable. You need power; I need {price}. Everyone wins."', accept: 'It shakes your hand with a smile, and you realise there was fine print you never saw.', ok: 'You spot the trick in its offer and point it out. It bows, amused, and corrects the price.', bad: 'You walk straight into its verbal trap. "Ah," it says. "That changes the price."', refuse: '"We will talk again," it says. "Everyone comes back."', sac: 'You offer a name. It writes it in a little book and smiles.' },
  reckless: { greet: '{N} is practically bouncing. "Deal? Deal! Come on! It\'s only {price}! Let\'s go!"', accept: 'It whoops and slams into you. When the dust settles you are stronger, and your heart will not slow down.', ok: 'You match its energy and talk it down in a rush. It does not notice it agreed to less.', bad: 'You slow down to think. It hates waiting. "MORE!"', refuse: 'It is already bored and gone before you finish refusing.', sac: 'You shout a name. It is off like a shot.' },
  calm: { greet: '{N} waits in perfect stillness. "There is no hurry," it says. "But when you are ready, the price is {price}."', accept: 'It bows its head. The deal settles into you like silt in still water.', ok: 'You sit with it in silence for a long time. When you finally speak, it asks for less.', bad: 'You rush. It disapproves. "Haste has a cost," it says.', refuse: 'It accepts your answer without a ripple.', sac: 'You speak a name. It closes its eyes and goes.' },
  jealous: { greet: '{N} looks at the people in your life with naked envy. "I want what they have. Give me {price}, and you will have me instead."', accept: 'It clings to you. From now on, you feel it watching anyone who gets close to you.', ok: 'You promise it your attention. It softens and asks for less.', bad: 'You mention someone you love. Its face twists. "More," it hisses.', refuse: '"You\'ll regret choosing them," it says.', sac: 'You give it a name. It goes, gleefully, to the one it was jealous of.' },
  cheerful: { greet: '{N} beams at you. "Ooh, a customer! A contract with me is SO much fun. Just {price}! Pinky promise!"', accept: 'It giggles and hugs you. Something bright and dizzying fills your chest.', ok: 'You make it laugh. It laughs so hard it forgets what it was going to charge.', bad: 'You are rude. Its smile freezes. "That\'s not nice," it says. The price goes up.', refuse: '"Aww," it says, deflating, and drifts away humming.', sac: 'You give it a name. It claps happily and skips off.' },
  cold: { greet: '{N} regards you without warmth. "Terms: {price}. In return, my power. I will not repeat myself."', accept: 'It touches your forehead. A chill spreads through you and never quite leaves.', ok: 'You negotiate like a lawyer, emotionless and exact. It approves, and adjusts the price.', bad: 'You get emotional. It finds that distasteful. The price rises.', refuse: 'It turns away without a word.', sac: 'You name someone. It nods once.' },
  ambitious: { greet: '{N} looks you up and down. "You could be something. With me, you WILL be. My investment costs {price}."', accept: 'It shakes your hand like a business partner. You feel ten feet tall, and hungry for more.', ok: 'You show it your plans. It is impressed and lowers its price.', bad: 'You seem small to it. "More," it says. "Prove you are worth it."', refuse: '"Then stay small," it says.', sac: 'You offer someone in your way. It approves.' },
  loyal: { greet: '{N} kneels before you like a knight. "Give me {price}, and I will be yours until one of us dies."', accept: 'It presses its forehead to your hand. You feel its loyalty settle around you like armour.', ok: 'You promise to be loyal in return. It believes you, and asks for less.', bad: 'You mention betraying someone once. It hesitates. "Then I need more," it says.', refuse: 'It bows its head and leaves. You think it will wait for you.', sac: 'You give it a name. It obeys, though it does not like it.' },
  violent: { greet: '{N} slams a fist into the wall beside your head. "I want blood. Give me {price}, and I will spill it for you."', accept: 'It cuts your palm and presses its own wound against it. Rage floods through you.', ok: 'You shove it back, hard. It grins and lowers its price.', bad: 'You flinch. It snarls. "More."', refuse: 'It smashes something on its way out.', sac: 'You give it a name. It howls and goes.' },
};

function huntStages(d: MinorDevil): [HuntStage, HuntStage, HuntStage] {
  const name = d.name;
  const N = cap(name);
  const files = pick(d, 'file', ['thin', 'thick with photographs', 'mostly redacted', 'stained with coffee and something darker']);
  const attack = pick(d, 'atk', ['It comes straight for you.', 'It moves faster than anything that size should.', 'The air itself seems to flinch away from it.', 'It screams, and every light nearby bursts.']);
  return [
    {
      bg: d.lair, pose: 'hidden',
      text: `The bounty file on ${name} is ${files}. It says ${d.sign}, and that ${d.habit}. The last hunter who took the job left a single note in the margin: "${cap(d.weak)}."\n\nYou find signs of it everywhere you look.`,
      opts: [
        [`Use the note: ${d.weak}`, 'smarts', -8, `You plan around its weakness and find exactly where it is weakest. ${N} has no idea you are coming.`, 'The note was wrong, or out of date. It hears you before you are ready.'],
        ['Search methodically, street by street', 'resolve', 0, 'Hours of patient searching pay off. You find its lair before it finds you.', 'You search for hours and grow careless. It finds you first.'],
        ['Draw it out into the open', 'strength', 5, `You make enough noise to wake the dead. ${N} comes out of hiding, furious and exposed.`, 'It comes out, but from a direction you did not expect.'],
      ],
    },
    {
      bg: d.lair, pose: 'attack',
      text: `${N} reveals itself: ${d.look}. ${attack}`,
      opts: [
        ['Meet it head on', 'strength', 5, 'You hit it with everything you have. It reels back, wounded.', 'It is stronger than you. Much stronger. You are thrown aside.'],
        ['Exploit its weakness mid-fight', 'smarts', 5, `${cap(d.weak)}. You use that, and it howls.`, 'You try, but it has learned from the last hunter.'],
        ['Pull back and live', 'flee', 0, 'You retreat before it can finish you. Some days, surviving is the win.', 'You get away, but not cleanly.'],
      ],
    },
    {
      bg: d.lair, pose: 'attack',
      text: `${N} is hurt, and a hurt devil is the most dangerous kind. Somewhere in ${d.look.split(' with ')[0]}, its heart pulses red.`,
      opts: [
        ['Strike for the heart', 'strength', 10, 'You drive your weapon into the red glow.', 'You miss the heart by a hand\'s width.'],
        ['Trap it and finish it', 'smarts', 5, 'You pin it in place and end it carefully.', 'It slips your trap at the last second.'],
        ['Stand firm as it charges', 'resolve', 10, 'You do not move. It runs onto your blade.', 'Your nerve breaks for one heartbeat. One is enough.'],
      ],
    },
  ];
}

export function minorStory(d: MinorDevil): DevilStory {
  const N = cap(d.name);
  const v = VOICE[d.temper];
  const fill = (s: string) => s.replace('{N}', N);
  return {
    key: d.key,
    epithet: `Born from the fear of ${d.name.replace(/^the /, '').replace(/ Devil$/, '').toLowerCase()}. ${cap(d.habit)}.`,
    lair: d.lair,
    sighting: {
      text: `It starts small: ${d.sign}. People pretend not to notice. Then you see it with your own eyes: ${d.look}.\n\nThey say ${d.habit}. Right now, it has not noticed you.`,
      observe: ['Watch it from a safe distance', `You watch until you see it: ${d.weak}. That could save your life one day.`, `${N} notices you watching. You barely get away.`],
      flee: ['Get away before it notices you', 'You slip away unseen. Your hands do not stop shaking for an hour.', 'It hears you. You run, and it follows longer than you would like.'],
      approach: ['Step out where it can see you', `${N} turns to look at you, interested. You are not running. Most people run.`, 'It lunges. You throw yourself back just in time.'],
    },
    voice: { greet: fill(v.greet), accept: v.accept, haggleOk: v.ok, haggleBad: v.bad, refuse: v.refuse, sacrifice: v.sac },
    hunt: huntStages(d),
    win: `${N} comes apart in a burst of black blood. ${pick(d, 'win', ['The silence afterwards is enormous.', 'Somewhere, people sleep easier tonight without knowing why.', 'It will never come back. Devils like this exist only once.', 'You stand in the wreckage, breathing hard, alive.'])}`,
    loss: `${N} leaves you broken. ${pick(d, 'loss', ['The last thing you see is it leaning over you.', 'It takes its time.', 'It does what it always does.', 'Nobody finds you for a long time.'])}`,
    ambush: `${cap(d.sign)}. You realise too late that it is happening to you. ${N} is right there: ${d.look}.`,
  };
}

export function minorMark(d: MinorDevil): MarkStory {
  const N = cap(d.name);
  return {
    temper: d.temper,
    name: `${N.replace(/^The /, 'The ').replace(/ Devil$/, '')}'s Mark`,
    burden: d.burden,
    echoes: [d.burden, `${cap(d.sign)}, just for a moment, just for you.`],
    power: [`Call ${d.name}`, `${N} answers. For a moment your enemy faces ${d.look}, and it does what it always does.`],
    demand: {
      text: `${cap(d.sign)}. This time it is for you. ${N} has come to collect.`,
      comply: ['Give it what it wants', `You let ${d.name} take what it came for. It leaves satisfied, and you feel a little less like yourself.`],
      refuse: ['Defy it', `You use what you know: ${d.weak}. It retreats, furious.`, 'It does not retreat. It takes what it came for, and more.'],
    },
  };
}

export const MINOR_STORIES: DevilStory[] = MINOR_DEVILS.map(minorStory);
export const MINOR_MARKS: Record<string, MarkStory> = Object.fromEntries(MINOR_DEVILS.map((d) => [d.key, minorMark(d)]));
