/**
 * Compact authoring for canon devils: one spec per devil builds its full story (sighting,
 * bargain, three-stage hunt, ambush), contract mark, ability kit and three-chapter
 * storyline. All prose is original to this game; canon devils are never drawn.
 */
import type { PassiveKind, Tier } from '../../core/bestiary';
import type { MentalTrait, Payment, StatKey } from '../../core/types';
import type { MarkStory } from '../marks';
import type { DevilStory } from './types';

export interface CanonSpec {
  key: string;
  name: string;
  tier: Tier;
  fear: [number, number];
  weight: number;
  price: Payment['kind'];
  temper: MentalTrait;
  lair: string;
  hue: number;
  epithet: string;
  /** The sighting: how its presence shows itself. */
  presence: string;
  /** What watching it teaches you. */
  weak: string;
  greet: string;
  accept: string;
  /** Hunt stage texts. */
  file: string;
  reveal: string;
  climax: string;
  win: string;
  loss: string;
  ambush: string;
  attack: [string, string];
  passive: [string, string, PassiveKind, StatKey?];
  burden: string;
  echoes: [string, string];
  demand: string;
  arc: {
    title: string;
    omen: string;
    meet: string;
    bound: string;
    slain: string;
    fled: string;
  };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function canonStory(c: CanonSpec): DevilStory {
  const N = cap(c.name);
  return {
    key: c.key,
    epithet: c.epithet,
    lair: c.lair,
    sighting: {
      text: c.presence,
      observe: ['Watch it, and learn', `You watch until you understand one thing about it: ${c.weak}`, `${N} feels your eyes on it. You run before it finishes turning around.`],
      flee: ['Leave before it notices you', 'You get away. For days afterwards you feel it, somewhere behind you, deciding whether you were worth following.', 'It notices. It lets you run, which is somehow worse.'],
      approach: ['Let it see you', `${N} regards you with something like interest. Most people run. You did not.`, 'It moves before you finish deciding. You are thrown across the street.'],
    },
    voice: {
      greet: c.greet,
      accept: c.accept,
      haggleOk: `You hold your ground and name a lower price. ${N} is quiet for a long moment, then agrees. Devils like this one respect nerve.`,
      haggleBad: `${N} does not haggle. It lets you finish, then asks for more, and you know the new price is a punishment.`,
      refuse: `${N} lets you walk away. It does not threaten you. It does not need to. Devils this old know everyone comes back.`,
      sacrifice: `You speak someone else's name. ${N} accepts the substitute without a word, and somewhere in the city a person stops existing the way they used to.`,
    },
    hunt: [
      {
        bg: c.lair, pose: 'hidden', text: c.file,
        opts: [
          ['Use what you know about it', 'smarts', 0, `You plan around it: ${c.weak} It works. You get close without being seen.`, 'What you thought you knew is wrong, or it has learned. It knows you are coming.'],
          ['Prepare for the worst and go in slow', 'resolve', 5, 'You go in with your will locked down tight. Whatever it throws at your mind slides off.', 'Your nerve frays long before you see it.'],
          ['Go in fast and loud', 'strength', 8, 'You hit its territory like a battering ram and it has no time to set its trap.', 'You charge straight into exactly what it wanted you to do.'],
        ],
      },
      {
        bg: c.lair, pose: 'attack', text: c.reveal,
        opts: [
          ['Take it head on', 'strength', 12, 'You meet it with everything you have, and for one exchange you are its equal.', `${N} was never your equal. It was always more.`],
          ['Turn its nature against it', 'smarts', 10, 'You make it do the thing it always does, at the wrong moment. It staggers.', 'It sees the trick and punishes you for trying.'],
          ['Retreat while you still can', 'flee', 0, 'You get out alive. Surviving a canon devil is a story most hunters never get to tell.', 'You get out, but it takes something with it.'],
        ],
      },
      {
        bg: c.lair, pose: 'attack', text: c.climax,
        opts: [
          ['End it', 'strength', 15, 'You put everything into one blow.', 'It is not enough. It was never going to be.'],
          ['Refuse to be afraid', 'resolve', 15, 'You stop being afraid of it, and a devil without your fear is smaller than it was.', 'It finds the fear you thought you had hidden.'],
          ['Gamble on its one weakness', 'smarts', 15, `You remember: ${c.weak} You bet your life on it.`, 'You were right about the weakness and wrong about the timing.'],
        ],
      },
    ],
    win: c.win,
    loss: c.loss,
    ambush: c.ambush,
  };
}

export function canonMark(c: CanonSpec): MarkStory {
  const N = cap(c.name);
  return {
    temper: c.temper,
    name: `${N.replace(/ Devil$/, '')}'s Mark`,
    burden: c.burden,
    echoes: c.echoes,
    power: [c.attack[0], c.attack[1]],
    demand: {
      text: c.demand,
      comply: ['Give it what it asks', `You do what ${c.name} wants. It is satisfied, for now. You feel a little more owned.`],
      refuse: ['Refuse it', `You refuse ${c.name} to its face. It considers you, and lets it go this once.`, `You refuse. ${N} reminds you, painfully, what a contract is.`],
    },
  };
}
