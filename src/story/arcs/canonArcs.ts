/**
 * Canon storylines: every canon devil has a three-chapter eventline.
 *  1. The omen: something is wrong in the world.
 *  2. The meeting: bargain (contract scene), fight (three-stage hunt) or run.
 *  3. The aftermath: what it left behind, depending on how it ended.
 * Canon storylines are rolled before every other arc (see storyYear priority).
 */
import { registerArc } from '../../core/arcs';
import { CONCEPTS, ensureDevil, setDevil } from '../../core/devils';
import { arcEnd, arcSet, check, gain, hintFor, register, type Ctx, type Scenario } from '../../core/story';
import { tierOf } from '../../core/bestiary';
import { moodFor, playerMental } from '../../core/traits';
import type { ArtSpec, Mood, Pose } from '../../core/types';
import { t } from '../../content/strings';
import { DEVIL_STORIES } from '../devilScenes';
import { NEW_CANON } from '../devils/canonAll';
import { OLD_CANON_ARCS } from '../devils/canonArcText';
import type { CanonSpec } from '../devils/canonSpec';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ARC_TEXT: Record<string, CanonSpec['arc']> = { ...OLD_CANON_ARCS, ...Object.fromEntries(NEW_CANON.map((c) => [c.key, c.arc])) };
const slug = (key: string) => key.replace('fear.', '');

function pic(c: Ctx, key: string, pose: Pose, mood?: Mood, fx: string[] = []): ArtSpec {
  const lair = DEVIL_STORIES[key]?.lair ?? 'street_night';
  return { bg: lair, devil: pose === 'hidden' && fx.includes('nodevil') ? undefined : key, pose, actors: [{ id: 'player', mood: mood ?? moodFor(playerMental(c.s)) }], fx: fx.filter((f) => f !== 'nodevil') };
}

const status = (c: Ctx, key: string) => c.s.devils[key]?.status ?? 'free';

function chapters(key: string): Scenario[] {
  const a = ARC_TEXT[key];
  const N = cap(t(key));
  const s = slug(key);
  return [
    {
      id: `arc.canon.${s}.1`, start: 'main', stages: { main: {
        title: a.title,
        text: () => a.omen,
        art: (c) => pic(c, key, 'hidden', 'scared'),
        options: [
          {
            label: 'Dig into it',
            hint: hintFor('smarts', 45),
            run: (c) => {
              arcSet(c, 'investigated', 1);
              if (check(c, 'smarts', 45)) {
                c.s = setDevil(c.s, key, { known: true });
                gain(c, { stats: { smarts: 2, sanity: -3 } });
                return { text: `You read everything: police reports, old Bureau files, a folklore book from the library that nobody has borrowed in thirty years. By the end, you understand what you are dealing with.\n\n${DEVIL_STORIES[key]?.sighting.observe[1] ?? ''}\n\nIf you ever face ${t(key)}, you will know where it is weak.`, art: pic(c, key, 'hidden', 'smirk') };
              }
              gain(c, { stats: { sanity: -6 } });
              return { text: `You dig, and dig, and find only more bodies and more silence. Worse, somewhere along the way, ${t(key)} noticed somebody was asking about it.`, art: pic(c, key, 'idle', 'scared') };
            },
          },
          {
            label: 'Warn the people you love',
            run: (c) => {
              arcSet(c, 'warned', 1);
              c.s = { ...c.s, relationships: c.s.relationships.map((r) => (r.alive && r.bond > 20 && r.role !== 'devil_companion' ? { ...r, bond: Math.min(100, r.bond + 5) } : r)) };
              gain(c, { stats: { sanity: 2 } });
              return { text: 'You call everyone. Some of them laugh at you. Most of them listen. Your mother tells you to be careful, and you hear in her voice that she is more afraid for you than for herself.', art: pic(c, key, 'hidden', 'sad', ['nodevil']) };
            },
          },
          {
            label: 'Keep your head down',
            run: (c) => {
              arcSet(c, 'hid', 1);
              gain(c, { stats: { sanity: -2 } });
              return { text: 'You stay inside, keep the curtains shut, and tell yourself it has nothing to do with you. It is a story about other people. Until it isn\'t.', art: pic(c, key, 'hidden', 'shy', ['nodevil']) };
            },
          },
        ],
      } },
    },
    {
      id: `arc.canon.${s}.2`, start: 'main', stages: { main: {
        title: (c) => (status(c, key) === 'free' ? `Face to face with ${t(key)}` : 'Someone got there first'),
        text: (c) => (status(c, key) === 'free'
          ? a.meet
          : status(c, key) === 'slain' ? `The trail goes cold. Then you hear: ${t(key)} is dead. You will never know if you are relieved or disappointed.` : `The trail leads to you. ${N} is already bound to you, and it finds the whole thing very funny.`),
        art: (c) => pic(c, key, status(c, key) === 'free' ? 'offer' : status(c, key) === 'slain' ? 'dead' : 'idle', 'scared'),
        options: [
          {
            label: 'Talk to it. Hear its price.',
            show: (c) => status(c, key) === 'free' && c.s.age >= 16,
            run: (c) => {
              arcSet(c, 'met', 'talk');
              return { text: `${N} listens. Then it names what it wants.`, art: pic(c, key, 'offer', 'scared'), chain: { scenario: 'contract', vars: { devil: key, ctx: 'storyline', discount: c.s.devils[key]?.known ? 1 : 0 } } };
            },
          },
          {
            label: 'Fight it, here and now',
            show: (c) => status(c, key) === 'free',
            run: (c) => {
              arcSet(c, 'met', 'fight');
              gain(c, { stats: { resolve: 2 } });
              return { text: `You draw whatever weapon you have. ${N} looks at you with something like respect, and something like hunger.`, art: pic(c, key, 'attack', 'angry', ['slash']), chain: { scenario: 'hunt', vars: { devil: key, story: 1 } } };
            },
          },
          {
            label: 'Run',
            show: (c) => status(c, key) === 'free',
            hint: hintFor('resolve', 50),
            run: (c) => {
              arcSet(c, 'met', 'run');
              if (check(c, 'resolve', 50)) {
                gain(c, { stats: { sanity: -4 } });
                return { text: `You run, and you do not look back, and somehow it lets you. You can feel it watching you go, filing you away for later.`, art: pic(c, key, 'idle', 'scared') };
              }
              if (c.rng.chance(0.5)) {
                gain(c, { stats: { health: -c.rng.int(6, 16), sanity: -6 } });
                return { text: `You run. It catches you once, almost lazily, and lets you go with something to remember it by.`, art: pic(c, key, 'attack', 'scared', ['claws', 'blood']) };
              }
              return { text: `You run. It does not let you.`, art: pic(c, key, 'attack', 'scared', ['claws']), chain: { scenario: 'ambush', vars: { devil: key } } };
            },
          },
          {
            label: 'Let it go',
            show: (c) => status(c, key) !== 'free',
            run: (c) => {
              arcEnd(c);
              return { text: 'Some stories end without you. This one did.' };
            },
          },
        ],
      } },
    },
    {
      id: `arc.canon.${s}.3`, start: 'main', stages: { main: {
        title: (c) => (status(c, key) === 'contracted' ? `Living with ${t(key)}` : status(c, key) === 'slain' ? `After ${t(key)}` : `${N} remembers you`),
        text: (c) => (status(c, key) === 'contracted' ? a.bound : status(c, key) === 'slain' ? a.slain : a.fled),
        art: (c) => pic(c, key, status(c, key) === 'slain' ? 'dead' : status(c, key) === 'contracted' ? 'idle' : 'hidden', status(c, key) === 'free' ? 'sad' : 'neutral'),
        options: [
          {
            label: 'Carry it with you',
            run: (c) => {
              arcEnd(c);
              const st = status(c, key);
              if (st === 'slain') gain(c, { notoriety: 4 + tierOf(key) * 2, stats: { resolve: 3, sanity: 2 } });
              else if (st === 'contracted') gain(c, { stats: { resolve: 2, sanity: -3 } });
              else gain(c, { stats: { sanity: -3 } });
              return { text: 'You go on living. That is the only thing anyone ever does, after something like this.' };
            },
          },
          {
            label: 'Tell someone the whole story',
            run: (c) => {
              arcEnd(c);
              gain(c, { stats: { sanity: 5 } });
              return { text: 'You tell someone you trust, all of it, from the beginning. They do not believe half of it. They hold your hand through the rest.' };
            },
          },
        ],
      } },
    },
  ];
}

const CANON_KEYS = CONCEPTS.filter((c) => c.canon && ARC_TEXT[c.key]).map((c) => c.key);
const ARC_WEIGHT: Record<number, number> = { 1: 5, 2: 4, 3: 3, 4: 1.6, 5: 0.35 };

for (const key of CANON_KEYS) {
  const chs = chapters(key);
  register(...chs);
  registerArc({
    id: `arc.canon.${slug(key)}`,
    title: ARC_TEXT[key].title,
    minAge: 15,
    maxAge: 85,
    weight: ARC_WEIGHT[tierOf(key)] ?? 2,
    priority: true,
    when: (s) => (s.devils[key]?.status ?? 'free') === 'free',
    start: (s, rng) => [ensureDevil(s, key, rng)[1], { devil: key }],
    chapters: chs.map((x) => x.id),
    gap: [1, 2],
  });
}

export const CANON_ARC_COUNT = CANON_KEYS.length;
