/**
 * Relationship scenarios. People have Japanese names, personalities (traits) and a bond
 * from -100 (hatred) to 100 (devotion). Intimacy is adults-only and always fades to black.
 */
import { takenNames } from '../core/people';
import { makeNpc, murder, npcAge, partnerOf, canBeIntimate, canDate, sendToPrison, patchRel } from '../core/people';
import { bondNpc, check, gain, hintFor, npcOf, patchNpc, register, setVar, type Ctx, type Scenario } from '../core/story';
import type { ArtSpec, Gender, Mood, Relationship, RelationRole } from '../core/types';
import { hashStr } from '../content/hash';
import { hasMark, powerOptions } from './marksEngine';
import { addWound } from '../core/wounds';

// ---------- helpers ----------

const pick = <T,>(c: Ctx, salt: string, list: T[]): T => list[hashStr(`${salt}|${c.s.age}|${c.s.seed}|${c.vars.npc ?? c.vars.sgiven}`) % list.length];
const full = (r: { family: string; given: string }) => (r.family ? `${r.family} ${r.given}` : r.given);
const they = (g: Gender) => (g === 'f' ? 'she' : 'he');
const them = (g: Gender) => (g === 'f' ? 'her' : 'him');
const their = (g: Gender) => (g === 'f' ? 'her' : 'his');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function n(c: Ctx): Relationship {
  const r = npcOf(c);
  if (r) return r;
  // fallback so text never crashes if someone died mid-scene
  return { id: '?', role: 'friend', bond: 0, alive: false, given: 'someone', family: '', gender: 'f', ageOffset: 0, look: 1, trait: 'kind', metAge: 0 };
}

const moodFor = (r: Relationship): Mood => (!r.alive ? 'dead' : r.bond >= 70 ? 'love' : r.bond >= 25 ? 'happy' : r.bond <= -50 ? 'angry' : r.bond < 0 ? 'smirk' : 'neutral');

function scene(c: Ctx, bg: string, npcMood?: Mood, playerMood: Mood = 'neutral', fx?: string[]): ArtSpec {
  const r = n(c);
  return { bg, actors: [{ id: 'player', mood: playerMood }, { id: r.id, mood: npcMood ?? moodFor(r) }], fx };
}

/** A stranger from scene vars (not yet a relationship). */
const stranger = (c: Ctx) => ({ given: String(c.vars.sgiven), family: String(c.vars.sfamily), gender: c.vars.sgender as Gender, look: Number(c.vars.slook), offset: Number(c.vars.soffset) });

function strangerScene(c: Ctx, bg: string, mood: Mood, playerMood: Mood = 'neutral', fx?: string[]): ArtSpec {
  const s = stranger(c);
  return { bg, actors: [{ id: 'player', mood: playerMood }, { id: 'stranger', mood, look: s.look, gender: s.gender }], fx };
}

/** Turn the stranger into a real relationship. */
function keepStranger(c: Ctx, role: RelationRole, bond: number) {
  const s = stranger(c);
  const [npc, st] = makeNpc(c.s, c.rng, { role, gender: s.gender, ageOffset: s.offset, bond });
  // keep the name they were introduced with, unless someone else in this life took it meanwhile
  const taken = takenNames(c.s);
  const free = !taken.given.has(s.given) && !taken.full.has(`${s.family} ${s.given}`);
  c.s = { ...st, relationships: st.relationships.map((r) => (r.id === npc.id ? { ...r, ...(free ? { given: s.given, family: s.family } : {}), look: s.look } : r)) };
  setVar(c, 'npc', npc.id);
}

const TRAIT_LINE: Record<string, string> = {
  kind: 'always asks how you are really doing',
  jealous: 'checks your phone when they think you are not looking',
  violent: 'has scarred knuckles and a short fuse',
  ambitious: 'talks about the future like it owes them something',
  shy: 'barely meets your eyes, but always shows up',
  cheerful: 'laughs loudly enough to make strangers smile',
  cold: 'is hard to read and harder to warm',
};

// ---------- meeting someone new ----------

const MEET_FRIEND = [
  ['convenience', 'At 3 a.m. in the convenience store, {name} is agonising between two identical rice balls. {They} asks your opinion like it is a matter of life and death.'],
  ['cafe', 'The café is full, so {name} asks if {they} can share your table. Two hours later you are still talking.'],
  ['school', 'At school, the new transfer student {name} gets seated next to you. {They} slides half an eraser across the desk without a word.'],
  ['park', 'At the park, {name} is trying to coax a stray cat out from under a bench. {They} looks up and asks if you have any food.'],
  ['bureau', 'During a long, boring shift, {name} sits down across from you with two cans of coffee and pushes one over.'],
  ['street_night', 'Waiting out a devil alert in a convenience store, you end up sharing a bag of chips with {name}, who jokes about everything.'],
] as const;

const MEET_ROMANCE = [
  ['festival', 'At the summer fireworks festival, {name} loses {their} friends in the crowd and ends up watching the sky next to you. When the biggest firework bursts, {they} grabs your sleeve without thinking.'],
  ['beach', 'At the beach at sunset, {name} is trying and failing to fly a kite. You help. It crashes into the sea. {They} laughs until {they} cries.'],
  ['cafe', 'A barista calls the wrong name and you and {name} reach for the same cup. {They} lets you have it, then writes {their} number on your sleeve.'],
  ['street_rain', 'Sheltering from a downpour under a shop awning, you find yourself shoulder to shoulder with {name}. {They} offers to share an umbrella.'],
  ['bar', 'At a tiny bar in the back streets, {name} is sitting alone, nursing a drink and reading. {They} catches you looking and smiles.'],
  ['shrine', 'At the summer festival, {name} wins a goldfish at the stall beside yours and tries to give it to you.'],
  ['hospital', 'Patched up after a bad night, you share the waiting room with {name}, who has a bandaged arm and a terrible sense of humour about it.'],
] as const;

const meet: Scenario = {
  id: 'rel.meet',
  start: 'main',
  stages: {
    main: {
      title: (c) => (c.vars.romance ? 'Someone catches your eye' : 'Someone new'),
      text: (c) => {
        const s = stranger(c);
        const [, line] = pick(c, 'meet', [...(c.vars.romance ? MEET_ROMANCE : MEET_FRIEND)]);
        const nm = full(s);
        return line.replaceAll('{name}', nm).replaceAll('{They}', cap(they(s.gender))).replaceAll('{they}', they(s.gender)).replaceAll('{their}', their(s.gender)) + `\n\n${nm} looks about ${Math.max(5, c.s.age + s.offset)}.`;
      },
      art: (c) => strangerScene(c, pick(c, 'meet', [...(c.vars.romance ? MEET_ROMANCE : MEET_FRIEND)])[0], 'happy'),
      options: [
        {
          label: 'Introduce yourself warmly',
          hint: hintFor('looks', 25),
          run: (c) => {
            const s = stranger(c);
            if (check(c, 'looks', 25)) {
              keepStranger(c, 'friend', c.rng.int(35, 55));
              gain(c, { stats: { sanity: 3 } });
              return { title: `You met ${full(s)}`, text: `You talk until the sky changes colour. By the end, ${s.given} has your number and you have a new friend.`, art: strangerScene(c, 'park', 'happy', 'happy') };
            }
            keepStranger(c, 'friend', 10);
            return { text: `It is a little awkward. ${s.given} is polite, but you can tell ${they(s.gender)} is not sure about you yet.`, art: strangerScene(c, 'park', 'neutral') };
          },
        },
        {
          label: 'Flirt',
          hint: hintFor('looks', 45),
          show: (c) => c.s.age >= 16 && c.s.age + Number(c.vars.soffset) >= 16 && !partnerOf(c.s),
          run: (c) => {
            const s = stranger(c);
            if (check(c, 'looks', 45)) {
              keepStranger(c, 'partner', c.rng.int(50, 65));
              gain(c, { stats: { sanity: 6 } });
              return { title: `You and ${s.given}`, text: `${s.given} laughs at your line, then leans in. "That was terrible," ${they(s.gender)} says. "Ask me to dinner anyway." You are seeing each other now.`, art: strangerScene(c, 'bar', 'love', 'happy', ['hearts']) };
            }
            keepStranger(c, 'friend', 5);
            gain(c, { stats: { sanity: -3 } });
            return { title: 'Rejected', text: `${s.given} gives you a long, pitying look. "Wow. No." At least ${they(s.gender)} is willing to stay friends, sort of.`, art: strangerScene(c, 'bar', 'smirk', 'sad') };
          },
        },
        {
          label: 'Be cold and dismissive',
          run: (c) => {
            const s = stranger(c);
            keepStranger(c, 'rival', -35);
            return { title: 'A bad first impression', text: `You brush ${them(s.gender)} off. ${s.given}\'s face hardens. You have just made an enemy, and ${they(s.gender)} will remember your name.`, art: strangerScene(c, 'street_night', 'angry') };
          },
        },
        { label: 'Keep to yourself', run: (c) => ({ text: `You let the moment pass. ${stranger(c).given} drifts out of your life as quickly as ${they(stranger(c).gender)} came.`, art: { bg: 'street_night', actors: [{ id: 'player', mood: 'neutral' }] } }) },
      ],
    },
  },
};

// ---------- spending time with someone (People tab) ----------

function interactText(c: Ctx): string {
  const r = n(c);
  const nm = full(r);
  const age = npcAge(c.s, r);
  const p = they(r.gender);
  if (r.forgotten) return `${nm}, ${age}. You have no memory of this person at all. A devil took that from you.\n\n${cap(p)} looks at you with a kind of grief you do not understand. "You really don't remember," ${p} says. It is not a question.`;
  let mood: string;
  if (r.role === 'parent') mood = r.bond > 50 ? `Your ${r.gender === 'f' ? 'mother' : 'father'} lights up when you visit.` : `Your ${r.gender === 'f' ? 'mother' : 'father'} sighs when you walk in.`;
  else if (r.role === 'partner') mood = r.bond > 60 ? `${cap(p)} kisses you hello like it has been weeks, not hours.` : `${cap(p)} has been distant lately.`;
  else if (r.role === 'spouse') mood = r.bond > 60 ? 'Home feels like home when you are together.' : 'The silences at dinner have been getting longer.';
  else if (r.role === 'ex') mood = `Things between you are still raw.`;
  else if (r.role === 'rival' || r.bond <= -30) mood = `${cap(p)} looks at you like ${p} is measuring you for a coffin.`;
  else mood = r.bond > 50 ? `${cap(p)} is one of the few people you trust.` : `You are still getting to know each other.`;
  return `${nm}, ${age}. ${cap(p)} ${TRAIT_LINE[r.trait]}.\n\n${mood}`;
}

const isLover = (r: Relationship) => r.role === 'partner' || r.role === 'spouse';

const interact: Scenario = {
  id: 'rel.interact',
  start: 'main',
  stages: {
    main: {
      title: (c) => full(n(c)),
      text: interactText,
      art: (c) => scene(c, n(c).role === 'parent' ? 'home' : isLover(n(c)) ? 'apartment' : 'park'),
      options: [
        {
          label: 'Spend time together',
          run: (c) => {
            const r = n(c);
            const gainBond = r.bond < 0 ? 4 : c.rng.int(6, 12);
            bondNpc(c, gainBond);
            gain(c, { stats: { sanity: 2 } });
            const lines = r.bond < 0
              ? [`You try. ${r.given} tolerates you for an hour. It is a start.`]
              : [`You walk along the river with ${r.given} and talk about nothing important.`, `${r.given} drags you to a tiny ramen place and insists you try the spiciest bowl.`, `You sit on a rooftop with ${r.given} watching the city lights flicker during a devil alert.`];
            return { text: pick(c, 'time', lines), art: scene(c, pick(c, 'timebg', ['river', 'bar', 'rooftop', 'cafe', 'festival', 'beach', 'street_day']), undefined, 'happy') };
          },
        },
        {
          label: 'Give a gift ($500)',
          show: (c) => c.s.money >= 500 && c.s.age >= 10,
          run: (c) => {
            bondNpc(c, c.rng.int(10, 18));
            gain(c, { money: -500 });
            return { text: `${n(c).given} unwraps it and goes quiet for a second. "You remembered," ${they(n(c).gender)} says.`, art: scene(c, 'apartment', 'happy', 'happy', ['hearts']) };
          },
        },
        {
          label: 'Ask them out',
          hint: (c) => hintFor('looks', 65 - n(c).bond * 0.5)(c),
          show: (c) => n(c).role === 'friend' && canDate(c.s, n(c)) && !partnerOf(c.s),
          run: (c) => {
            const r = n(c);
            if (check(c, 'looks', 65 - r.bond * 0.5)) {
              patchNpc(c, { role: 'partner' });
              bondNpc(c, 10);
              gain(c, { stats: { sanity: 8 } });
              return { title: `You and ${r.given}`, text: `${r.given} stares at you, then laughs. "Took you long enough." You are together now.`, art: scene(c, 'shrine', 'love', 'happy', ['hearts']) };
            }
            bondNpc(c, -8);
            gain(c, { stats: { sanity: -4 } });
            return { title: 'Not like that', text: `${r.given} winces. "I... I like you, but not like that." The walk home is very long.`, art: scene(c, 'street_night', 'sad', 'sad') };
          },
        },
        {
          label: 'Spend the night together',
          show: (c) => isLover(n(c)) && canBeIntimate(c.s, n(c)) && n(c).bond >= 45,
          run: (c) => {
            const r = n(c);
            patchNpc(c, { intimate: true });
            bondNpc(c, c.rng.int(6, 12));
            gain(c, { stats: { sanity: c.rng.int(5, 9), health: 2 } });
            if (hasMark(c, 'fear.angel')) {
              patchNpc(c, { ageOffset: n(c).ageOffset + 3 });
              return { title: 'A night together, and its cost', text: `You forget the gloves. In the morning there is grey in ${r.given}'s hair that was not there last night, and three years gone that you will never be able to give back. ${cap(they(r.gender))} does not know. You do.`, art: scene(c, 'bedroom', 'love', 'sad', ['hearts', 'fade']) };
            }
            const lines = [
              `${r.given} pulls you close as the rain starts against the window. The rest of the night belongs to the two of you.`,
              `Candlelight, cheap wine, and ${r.given} laughing into your shoulder. You turn off the lights. What happens next is nobody else's business.`,
              `For one night the city, the devils and the contracts all go away. There is only ${r.given}. In the morning you wake tangled together, and for once you are not afraid.`,
            ];
            return { title: 'A night together', text: pick(c, 'night', lines), art: scene(c, 'bedroom', 'love', 'love', ['hearts', 'fade']) };
          },
        },
        {
          label: 'Propose marriage',
          hint: (c) => `Bond ${Math.round(n(c).bond)}`,
          show: (c) => n(c).role === 'partner' && c.s.age >= 18 && npcAge(c.s, n(c)) >= 18 && n(c).bond >= 60,
          run: (c) => {
            const r = n(c);
            if (c.rng.chance(Math.min(0.95, r.bond / 100 + 0.1))) {
              patchNpc(c, { role: 'spouse' });
              bondNpc(c, 15);
              gain(c, { stats: { sanity: 12 }, money: -3000 });
              return { title: 'Married', text: `On one knee, ring shaking in your hand, you ask. ${r.given} says yes before you finish the sentence. The wedding is small, loud, and perfect.`, art: scene(c, 'shrine', 'love', 'love', ['hearts']) };
            }
            bondNpc(c, -15);
            gain(c, { stats: { sanity: -8 } });
            return { title: 'Not yet', text: `${r.given} closes your hand around the ring. "I can't. Not yet. I'm sorry." Something between you cracks.`, art: scene(c, 'apartment', 'sad', 'sad') };
          },
        },
        {
          label: 'Try to make amends',
          hint: hintFor('resolve', 50),
          show: (c) => n(c).bond < 0,
          run: (c) => {
            const r = n(c);
            if (check(c, 'resolve', 50)) {
              bondNpc(c, 25);
              if (r.role === 'rival' && r.bond + 25 > -15) patchNpc(c, { role: 'friend' });
              return { text: `You swallow your pride and apologise properly. ${r.given} is quiet for a long time. "...Fine," ${they(r.gender)} says at last. "Fine."`, art: scene(c, 'park', 'neutral') };
            }
            bondNpc(c, -5);
            return { text: `${r.given} hears you out, then laughs in your face.`, art: scene(c, 'street_night', 'smirk', 'sad') };
          },
        },
        {
          label: 'Try to remember them',
          hint: hintFor('resolve', 65),
          show: (c) => !!n(c).forgotten,
          run: (c) => {
            const r = n(c);
            if (check(c, 'resolve', 65)) {
              patchNpc(c, { forgotten: false, bond: 25 });
              gain(c, { stats: { sanity: 5 } });
              return { title: 'A crack of light', text: `${r.given} shows you old photographs, one by one. On the fortieth, something breaks open: a laugh, a summer, a name. Not everything comes back. Enough does.`, art: scene(c, 'apartment', 'love', 'sad') };
            }
            gain(c, { stats: { sanity: -4 } });
            return { title: 'Nothing', text: `You look at the photographs of yourself with ${r.given}. It is like looking at strangers. ${cap(they(r.gender))} leaves quietly.`, art: scene(c, 'apartment', 'sad', 'sad') };
          },
        },
        {
          label: 'Command them (the Leash)',
          hint: () => 'Control Devil · always works · costs you',
          show: (c) => hasMark(c, 'fear.control') && n(c).role !== 'devil_companion' && !n(c).obedient,
          run: (c) => {
            const r = n(c);
            patchNpc(c, { obedient: true, bond: Math.max(n(c).bond, 60) });
            gain(c, { stats: { sanity: -6 } });
            return { title: 'Obedience', text: `You tell ${r.given} to love you. ${cap(they(r.gender))} blinks, and then ${they(r.gender)} does, completely and without question. ${cap(their(r.gender))} eyes are a little emptier than before. You will never know what ${they(r.gender)} really thought of you.`, art: scene(c, 'apartment', 'neutral', 'smirk') };
          },
        },
        {
          label: 'Drive three nails into them (the Curse)',
          hint: () => 'Curse Devil · certain death · costs years',
          show: (c) => hasMark(c, 'fear.curse') && n(c).bond < 0,
          run: (c) => {
            const r = n(c);
            patchNpc(c, { alive: false });
            gain(c, { lifespan: -3, stats: { sanity: -8 } });
            c.s = { ...c.s, counters: { ...c.s.counters, murders: (c.s.counters.murders ?? 0) + 1 } };
            return { title: 'One. Two. Three.', text: `You brush past ${r.given} on the street three times in one afternoon. That night, something enormous hums a nursery rhyme outside ${their(r.gender)} window. ${cap(they(r.gender))} is found in the morning with no marks at all. Nobody could ever prove anything.`, art: scene(c, 'graveyard', 'dead', 'neutral', ['blood']) };
          },
        },
        {
          label: 'Look at how long they have (Death)',
          show: (c) => hasMark(c, 'fear.death') && n(c).role !== 'devil_companion',
          run: (c) => {
            const r = n(c);
            const years = 1 + (hashStr(`${r.id}|death`) % 40);
            gain(c, { stats: { sanity: -2 } });
            return { title: 'You see it', text: `You look at ${r.given} and feel it, the way you always do now: ${years} year${years === 1 ? '' : 's'}. ${years < 5 ? 'You hug them a little too long. They ask what is wrong. You do not tell them.' : 'Enough time. Maybe.'}`, art: scene(c, 'park', undefined, 'sad') };
          },
        },
        {
          label: 'Argue with them',
          run: (c) => {
            const r = n(c);
            bondNpc(c, -c.rng.int(15, 25));
            const after = n(c);
            if (after.bond <= -30 && after.role !== 'parent' && after.role !== 'child') patchNpc(c, { role: 'rival' });
            gain(c, { stats: { sanity: -3 } });
            return { title: 'A fight', text: `It starts small and ends with both of you shouting. ${r.given} says something unforgivable. So do you.`, art: scene(c, 'apartment', 'angry', 'angry') };
          },
        },
        {
          label: 'Break up',
          show: (c) => isLover(n(c)),
          run: (c) => {
            const r = n(c);
            patchNpc(c, { role: 'ex', bond: Math.min(n(c).bond, 0) - 20 });
            gain(c, { stats: { sanity: -6 } });
            return { title: 'It is over', text: `You tell ${r.given} it is over. ${cap(they(r.gender))} does not cry until you are gone. You hear about it later from friends.`, art: scene(c, 'street_rain', 'sad', 'sad', ['rain']) };
          },
        },
        {
          label: 'Beat them up',
          hint: (c) => hintFor('strength', n(c).trait === 'violent' ? 55 : 40)(c),
          show: (c) => c.s.age >= 13 && n(c).role !== 'parent' && n(c).role !== 'child',
          run: (c) => {
            const r = n(c);
            if (check(c, 'strength', r.trait === 'violent' ? 55 : 40)) {
              patchNpc(c, { role: 'rival', bond: Math.min(n(c).bond, 0) - 50 });
              gain(c, { stats: { sanity: -4, strength: 1 } });
              return { title: 'Violence', text: `You leave ${r.given} bleeding on the pavement. ${cap(they(r.gender))} will never forgive this, and you know it.`, art: scene(c, 'alley', 'angry', 'angry', ['blood']) };
            }
            patchNpc(c, { role: 'rival', bond: Math.min(n(c).bond, 0) - 40 });
            const hurt = c.rng.int(8, 18);
            gain(c, { stats: { health: -hurt, sanity: -4 } });
            c.s = addWound(c.s, c.rng, hurt, `${full(r)}'s fists`, 'blunt');
            return { title: 'You lose the fight', text: `${r.given} is faster than you expected. You wake up in the alley with a broken nose.`, art: scene(c, 'alley', 'smirk', 'sad', ['blood']) };
          },
        },
        {
          label: 'Kill them',
          hint: (c) => `Strength · murder (${Math.round((0.25 + c.s.stats.smarts / 200) * 100)}% to get away)`,
          show: (c) => c.s.age >= 16 && n(c).role !== 'devil_companion',
          run: (c) => {
            const r = n(c);
            if (check(c, 'strength', 40)) {
              const res = murder(c.s, c.rng, r.id);
              c.s = res.state;
              const caught = res.caught
                ? `\n\nThe police find you within a week. The trial is short. You are sentenced to ${c.s.prisonUntil! - c.s.age} years.`
                : `\n\nNobody ever connects you to it. You have to live with that.`;
              return { title: `You killed ${r.given}`, text: `You wait until ${r.given} is alone. It is quicker than you thought it would be, and much worse.${caught}`, art: scene(c, 'alley', 'dead', 'angry', res.caught ? ['blood_heavy', 'cuffs'] : ['blood_heavy']) };
            }
            patchNpc(c, { role: 'rival', bond: -100 });
            gain(c, { stats: { health: -c.rng.int(10, 20), sanity: -8 } });
            if (c.rng.chance(0.4)) {
              c.s = sendToPrison(c.s, c.rng.int(2, 5));
              return { title: 'Attempted murder', text: `${r.given} fights you off and screams for help. You are arrested that night for attempted murder.`, art: scene(c, 'alley', 'angry', 'scared', ['cuffs']) };
            }
            return { title: 'It goes wrong', text: `${r.given} fights you off and escapes. Now ${they(r.gender)} knows exactly what you are, and ${they(r.gender)} will come for you.`, art: scene(c, 'alley', 'angry', 'scared', ['blood']) };
          },
        },
      ],
    },
  },
};

// ---------- devil companion ----------

const companion: Scenario = {
  id: 'rel.companion',
  start: 'main',
  stages: {
    main: {
      title: (c) => n(c).given,
      text: (c) => `${n(c).given}, your little devil, is curled up on your pillow. It opens one eye when you come in. Its bond with you is ${Math.round(n(c).bond)}.`,
      art: (c) => ({ bg: 'apartment', actors: [{ id: 'player', mood: 'happy' }, { id: n(c).id, mood: moodFor(n(c)) }] }),
      options: [
        { label: 'Feed it (raw meat, $200)', show: (c) => c.s.money >= 200, run: (c) => { bondNpc(c, 15); gain(c, { money: -200 }); return { text: `${n(c).given} devours the meat, bones and all, then purrs like a garbage disposal.` }; } },
        { label: 'Play with it', run: (c) => { bondNpc(c, 8); gain(c, { stats: { sanity: 4 } }); return { text: `You throw a ball. ${n(c).given} eats the ball. You both seem happy with this.` }; } },
        { label: 'Train together', run: (c) => { bondNpc(c, 5); gain(c, { stats: { strength: 2, resolve: 1 } }); return { text: `You spar on the roof. ${n(c).given} bites you twice, affectionately.` }; } },
        { label: 'Send it away', run: (c) => { patchNpc(c, { alive: false }); gain(c, { stats: { sanity: -5 } }); return { title: 'Goodbye', text: `You open the window. ${n(c).given} looks back at you once, then is gone into the night.` }; } },
      ],
    },
  },
};

// ---------- confession ----------

const confession: Scenario = {
  id: 'rel.confession',
  start: 'main',
  stages: {
    main: {
      title: (c) => `${n(c).given} has something to say`,
      text: (c) => {
        const r = n(c);
        return `${full(r)} asks you to meet behind the old shrine at sunset. ${cap(they(r.gender))} will not look at you. Finally, all in a rush: "I like you. I have for a long time. I needed you to know, in case a devil gets one of us first."`;
      },
      art: (c) => scene(c, 'shrine', 'love', 'neutral'),
      options: [
        { label: 'Say you feel the same', run: (c) => { patchNpc(c, { role: 'partner' }); bondNpc(c, 15); gain(c, { stats: { sanity: 8 } }); return { title: 'Together', text: `${n(c).given}'s face goes red, then breaks into the biggest smile you have ever seen. You walk home holding hands.`, art: scene(c, 'shrine', 'love', 'love', ['hearts']) }; } },
        { label: 'Let them down gently', run: (c) => { bondNpc(c, -10); gain(c, { stats: { sanity: -2 } }); return { text: `"I'm sorry," you say. ${n(c).given} nods too fast. "No, it's fine. I just had to say it." It is not fine, but it might be one day.`, art: scene(c, 'shrine', 'sad', 'sad') }; } },
        { label: 'Laugh at them', run: (c) => { patchNpc(c, { role: 'rival', bond: -45 }); return { title: 'Cruelty', text: `You laugh. You see the exact moment ${n(c).given}'s heart breaks, and the moment it turns to hate.`, art: scene(c, 'shrine', 'angry', 'smirk') }; } },
      ],
    },
  },
};

// ---------- date night ----------

const dateNight: Scenario = {
  id: 'rel.date_night',
  start: 'main',
  stages: {
    main: {
      title: (c) => `An evening with ${n(c).given}`,
      text: (c) => `${n(c).given} texts you: "Tonight. Just us. No hunting, no work. Please?"`,
      art: (c) => scene(c, 'apartment', 'happy'),
      options: [
        { label: 'A fancy dinner ($300)', show: (c) => c.s.money >= 300, run: (c) => { bondNpc(c, 12); gain(c, { money: -300, stats: { sanity: 5 } }); return { text: `White tablecloths, a view of the bay, and ${n(c).given} stealing food off your plate. A perfect night.${hasMark(c, 'fear.famine') ? ' Every bite tastes of ash. You smile through all of it so they never know.' : ''}`, art: scene(c, 'bar', 'love', 'happy', ['hearts']) }; } },
        {
          label: 'Stay in together',
          run: (c) => {
            bondNpc(c, 8);
            gain(c, { stats: { sanity: 6 } });
            if (canBeIntimate(c.s, n(c))) {
              patchNpc(c, { intimate: true });
              return { title: 'A quiet night in', text: `Takeout, a bad movie neither of you watches, and ${n(c).given} falling asleep on your chest long after the lights go out.`, art: scene(c, 'bedroom', 'love', 'love', ['hearts', 'fade']) };
            }
            return { title: 'A quiet night in', text: `You build a blanket fort and watch old monster films until ${n(c).given} falls asleep on your shoulder.`, art: scene(c, 'apartment', 'love', 'happy', ['hearts']) };
          },
        },
        { label: 'Cancel. You have work.', run: (c) => { bondNpc(c, -12); c.s = { ...c.s, career: { ...c.s.career, performance: Math.min(100, c.s.career.performance + 6) } }; return { text: `"Of course," ${n(c).given} texts back. Just that. Nothing else.`, art: scene(c, 'office', 'sad', 'neutral') }; } },
      ],
    },
  },
};

// ---------- jealousy ----------

const jealousy: Scenario = {
  id: 'rel.jealousy',
  start: 'main',
  stages: {
    main: {
      title: 'Jealousy',
      text: (c) => {
        const o = c.s.relationships.find((r) => r.id === c.vars.other);
        return `${n(c).given} throws your phone onto the bed. "Who is ${o ? o.given : 'this'}? Why are they texting you at 2 a.m.?" ${cap(their(n(c).gender))} eyes are red.`;
      },
      art: (c) => scene(c, 'apartment', 'angry', 'scared'),
      options: [
        { label: 'Calmly reassure them', hint: hintFor('looks', 45), run: (c) => { if (check(c, 'looks', 45)) { bondNpc(c, 8); return { text: `You explain, patiently, until ${n(c).given} believes you. ${cap(they(n(c).gender))} apologises into your shirt.`, art: scene(c, 'apartment', 'love', 'happy') }; } bondNpc(c, -12); return { text: `Nothing you say helps. ${n(c).given} sleeps on the couch.`, art: scene(c, 'apartment', 'angry', 'sad') }; } },
        {
          label: 'Cut that friend out of your life',
          run: (c) => {
            bondNpc(c, 10);
            c.s = patchRel(c.s, String(c.vars.other), { bond: -40, role: 'rival' });
            gain(c, { stats: { sanity: -4 } });
            return { text: `You delete the number in front of ${them(n(c).gender)}. Your friend finds out, of course. They will not forgive you.`, art: scene(c, 'apartment', 'happy', 'sad') };
          },
        },
        { label: 'Snap back', run: (c) => { bondNpc(c, -20); gain(c, { stats: { sanity: -3 } }); return { title: 'Shouting', text: `"You don't own me!" The neighbours bang on the wall. Neither of you sleeps.`, art: scene(c, 'apartment', 'angry', 'angry') }; } },
      ],
    },
  },
};

// ---------- betrayal ----------

const betrayal: Scenario = {
  id: 'rel.betrayal',
  start: 'main',
  stages: {
    main: {
      title: 'Betrayal',
      text: (c) => `You come home early. There is a second pair of shoes by the door. From the bedroom, you hear ${n(c).given}'s laugh, and someone else's voice.`,
      art: (c) => scene(c, 'apartment', 'scared', 'angry'),
      options: [
        { label: 'Forgive them', run: (c) => { bondNpc(c, 15); gain(c, { stats: { sanity: -8 } }); return { text: `${n(c).given} begs, cries, swears it meant nothing. You choose to believe it. Some nights you even manage to.`, art: scene(c, 'apartment', 'sad', 'sad') }; } },
        { label: 'Walk out for good', run: (c) => { patchNpc(c, { role: 'ex', bond: -40 }); gain(c, { stats: { sanity: -8, resolve: 3 } }); return { title: 'Gone', text: `You do not say a word. You pack a bag, leave your key on the table, and never come back.`, art: { bg: 'street_rain', actors: [{ id: 'player', mood: 'sad' }], fx: ['rain'] } }; } },
        {
          label: 'Make the other one pay',
          run: (c) => {
            const [rival, st] = makeNpc(c.s, c.rng, { role: 'rival', bond: -70, trait: 'violent' });
            c.s = st;
            patchNpc(c, { role: 'ex', bond: -30 });
            gain(c, { stats: { sanity: -6, strength: 1 } });
            return { title: 'Revenge', text: `You drag ${full(rival)} out of your bed and throw ${them(rival.gender)} down the stairs. ${cap(they(rival.gender))} limps away swearing to kill you. ${n(c).given} is gone by morning.`, art: { bg: 'apartment', actors: [{ id: 'player', mood: 'angry' }, { id: rival.id, mood: 'angry' }], fx: ['blood'] } };
          },
        },
        {
          label: 'Kill them',
          show: (c) => c.s.age >= 16,
          run: (c) => {
            const r = n(c);
            const res = murder(c.s, c.rng, r.id);
            c.s = res.state;
            const tail = res.caught ? `\n\nThe police are waiting when you come out. You get ${c.s.prisonUntil! - c.s.age} years.` : '\n\nIt is ruled a devil attack. Nobody suspects you.';
            return { title: 'A crime of passion', text: `Something in you goes very cold and very quiet. When it is over, ${r.given} is not breathing.${tail}`, art: scene(c, 'apartment', 'dead', 'angry', res.caught ? ['blood_heavy', 'cuffs'] : ['blood_heavy']) };
          },
        },
      ],
    },
  },
};

// ---------- proposal from partner ----------

const proposal: Scenario = {
  id: 'rel.proposal',
  start: 'main',
  stages: {
    main: {
      title: (c) => `${n(c).given} gets down on one knee`,
      text: (c) => `On the bridge at dusk, ${n(c).given} kneels with a little box. "Every day you go out there, I think you might not come back. So come back to me, always. Marry me?"`,
      art: (c) => scene(c, 'river', 'love', 'scared', ['hearts']),
      options: [
        { label: 'Yes!', run: (c) => { patchNpc(c, { role: 'spouse' }); bondNpc(c, 15); gain(c, { stats: { sanity: 12 } }); return { title: 'Married', text: `You say yes, then yes again, louder. The wedding is held at a little shrine with too many guests and too much sake.`, art: scene(c, 'shrine', 'love', 'love', ['hearts']) }; } },
        { label: 'Not yet', run: (c) => { bondNpc(c, -12); return { text: `${n(c).given} smiles bravely and closes the box. "Okay. I'll ask again."`, art: scene(c, 'river', 'sad', 'sad') }; } },
        { label: 'End the relationship', run: (c) => { patchNpc(c, { role: 'ex', bond: -35 }); gain(c, { stats: { sanity: -8 } }); return { title: 'Heartbreak', text: `"I can't," you say, and you watch ${n(c).given}'s whole future fall off the bridge into the water.`, art: scene(c, 'river', 'sad', 'sad', ['rain']) }; } },
      ],
    },
  },
};

// ---------- rivals ----------

const RIVAL_INSULTS = [
  'In front of everyone, {name} knocks your lunch tray to the floor and laughs. "Devil bait," {they} sneers.',
  '{name} spreads a rumour that you made a deal with a devil. Half your neighbourhood stops talking to you.',
  'At work, {name} takes credit for your report in front of the boss, then smirks at you over the coffee machine.',
  'Outside a bar, {name} shoves you into the wall. "Hunters like you get people killed," {they} spits.',
];

const rivalInsult: Scenario = {
  id: 'rel.rival_insult',
  start: 'main',
  stages: {
    main: {
      title: 'Someone has it out for you',
      text: (c) => {
        const s = stranger(c);
        return pick(c, 'insult', RIVAL_INSULTS).replaceAll('{name}', full(s)).replaceAll('{they}', they(s.gender));
      },
      art: (c) => strangerScene(c, pick(c, 'insultbg', ['school', 'office', 'bar', 'street_night']), 'smirk', 'angry'),
      options: [
        { label: 'Let it go', run: (c) => { gain(c, { stats: { resolve: 2, sanity: -2 } }); return { text: `You walk away. ${stranger(c).given} laughs at your back, but the moment passes.`, art: { bg: 'street_night', actors: [{ id: 'player', mood: 'neutral' }] } }; } },
        {
          label: 'Fight them here and now',
          hint: hintFor('strength', 40),
          run: (c) => {
            const s = stranger(c);
            if (check(c, 'strength', 40)) {
              keepStranger(c, 'rival', -55);
              gain(c, { stats: { strength: 1, resolve: 2 } });
              return { title: 'You win the fight', text: `You put ${s.given} on the ground in front of everyone. ${cap(they(s.gender))} gets up slowly, bleeding, and looks at you with pure hatred.`, art: strangerScene(c, 'street_night', 'angry', 'angry', ['blood']) };
            }
            keepStranger(c, 'rival', -40);
            gain(c, { stats: { health: -c.rng.int(6, 14), sanity: -3 } });
            return { title: 'You lose the fight', text: `${s.given} beats you badly while people film it on their phones.`, art: strangerScene(c, 'street_night', 'smirk', 'sad', ['blood']) };
          },
        },
        { label: 'Smile, and plan your revenge', run: (c) => { keepStranger(c, 'rival', -70); gain(c, { stats: { sanity: -3, smarts: 1 } }); return { title: 'A grudge', text: `You smile and say nothing. Inside, you start planning. ${stranger(c).given} has no idea what is coming.`, art: strangerScene(c, 'street_night', 'smirk', 'smirk') }; } },
        {
          label: 'Disarm them with a joke',
          hint: hintFor('looks', 55),
          run: (c) => {
            const s = stranger(c);
            if (check(c, 'looks', 55)) {
              keepStranger(c, 'friend', 30);
              return { title: 'Unexpected', text: `You say something so ridiculous that ${s.given} snorts despite ${their(s.gender)}self. By the end of the night you are drinking together.`, art: strangerScene(c, 'bar', 'happy', 'happy') };
            }
            keepStranger(c, 'rival', -45);
            return { text: `Your joke lands badly. Now ${s.given} hates you AND thinks you are an idiot.`, art: strangerScene(c, 'street_night', 'angry', 'sad') };
          },
        },
      ],
    },
  },
};

const rivalAttack: Scenario = {
  id: 'rel.rival_attack',
  start: 'main',
  stages: {
    main: {
      title: (c) => `${full(n(c))} comes for you`,
      text: (c) => `Walking home, you hear footsteps matching yours. ${full(n(c))} steps out of the dark with a knife and a look you have only ever seen on devils. "I've been waiting a long time for this."`,
      art: (c) => scene(c, 'alley', 'angry', 'scared'),
      options: [
        {
          label: 'Fight back',
          hint: (c) => hintFor('strength', n(c).trait === 'violent' ? 60 : 48)(c),
          run: (c) => {
            const r = n(c);
            if (check(c, 'strength', r.trait === 'violent' ? 60 : 48)) {
              gain(c, { stats: { health: -c.rng.int(3, 9) } });
              return { title: 'You win', text: `You twist the knife out of ${r.given}'s hand and slam ${them(r.gender)} into the wall. ${cap(they(r.gender))} slides down it, beaten. ${cap(their(r.gender))} life is in your hands.`, art: scene(c, 'alley', 'scared', 'angry', ['blood']), next: 'aftermath' };
            }
            const dmg = c.rng.int(18, 40);
            gain(c, { stats: { health: -dmg, sanity: -6 } });
            c.s = addWound(c.s, c.rng, dmg, `${full(r)}'s knife`, 'blade');
            if (c.s.stats.health <= 0) c.s = { ...c.s, flags: { ...c.s.flags, murdered: true } };
            return { title: 'Stabbed', text: `The knife goes in before you can react. ${r.given} runs, leaving you bleeding in the alley.${c.s.stats.health <= 0 ? '' : ' A passer-by calls an ambulance just in time.'}`, art: scene(c, 'alley', 'smirk', 'scared', ['blood']) };
          },
        },
        {
          label: 'Run',
          hint: hintFor('resolve', 35),
          run: (c) => {
            if (check(c, 'resolve', 35)) return { text: `You run through the back streets until you lose ${them(n(c).gender)}. This is not over.`, art: { bg: 'street_night', actors: [{ id: 'player', mood: 'scared' }] } };
            gain(c, { stats: { health: -c.rng.int(8, 16) } });
            return { text: `${n(c).given} catches you at the corner and slashes your back before you break free.`, art: scene(c, 'alley', 'angry', 'scared', ['blood']) };
          },
        },
        {
          label: 'Talk them down',
          hint: hintFor('looks', 60),
          run: (c) => {
            const r = n(c);
            if (check(c, 'looks', 60)) {
              bondNpc(c, 45);
              return { title: 'Words, not knives', text: `You talk. About what happened, about what you both lost. Slowly ${r.given}'s knife hand drops. ${cap(they(r.gender))} walks away without a word. The hatred is not gone, but it has cooled.`, art: scene(c, 'alley', 'sad', 'neutral') };
            }
            gain(c, { stats: { health: -c.rng.int(12, 22) } });
            if (c.s.stats.health <= 0) c.s = { ...c.s, flags: { ...c.s.flags, murdered: true } };
            return { text: `${r.given} is not interested in talking. The knife answers for ${them(r.gender)}.`, art: scene(c, 'alley', 'angry', 'scared', ['blood']) };
          },
        },
        ...powerOptions((c, _adv, text) => ({ title: 'Your devil answers', text: `${text}\n\n${n(c).given} is thrown against the wall, broken. ${cap(their(n(c).gender))} life is in your hands.`, art: scene(c, 'alley', 'scared', 'angry', ['blood_heavy']), next: 'aftermath' })),
      ],
    },
    aftermath: {
      title: 'Their life in your hands',
      text: (c) => `${n(c).given} lies against the wall, breathing hard, waiting to see what you will do.`,
      art: (c) => scene(c, 'alley', 'scared', 'angry'),
      options: [
        { label: 'Let them go', run: (c) => { bondNpc(c, 30); gain(c, { stats: { resolve: 3 } }); return { text: `You drop the knife at ${their(n(c).gender)} feet and walk away. Mercy is its own kind of victory.`, art: { bg: 'street_night', actors: [{ id: 'player', mood: 'neutral' }] } }; } },
        {
          label: 'Call the police',
          run: (c) => {
            patchNpc(c, { alive: false });
            gain(c, { notoriety: 2 });
            return { text: `The police take ${n(c).given} away in cuffs. Attempted murder. You will not see ${them(n(c).gender)} again for a very long time.`, art: scene(c, 'alley', 'angry', 'neutral', ['cuffs']) };
          },
        },
        {
          label: 'Finish it',
          run: (c) => {
            const r = n(c);
            const res = murder(c.s, c.rng, r.id, true);
            c.s = res.state;
            return { title: 'Self-defence', text: `You finish what ${r.given} started. The police rule it self-defence${res.caught ? ', but the judge still gives you a year for going too far' : ''}.`, art: scene(c, 'alley', 'dead', 'angry', res.caught ? ['blood_heavy', 'cuffs'] : ['blood_heavy']) };
          },
        },
      ],
    },
  },
};

// ---------- parents ----------

const parentTalk: Scenario = {
  id: 'rel.parent_talk',
  start: 'main',
  stages: {
    main: {
      title: (c) => `Your ${n(c).gender === 'f' ? 'mother' : 'father'} wants to talk`,
      text: (c) => pick(c, 'parent', [
        `${n(c).given} sits you down at the kitchen table. "There was another attack near your school today. I need you to promise me you'll run if you ever see one."`,
        `${n(c).given} comes home late, exhausted, and finds you still awake. "Can't sleep either?" ${cap(they(n(c).gender))} makes two cups of cocoa.`,
        `${n(c).given} finds your drawings of devils. "Where did you see these?" ${they(n(c).gender)} asks quietly.`,
      ]),
      art: (c) => scene(c, 'home', 'neutral'),
      options: [
        { label: 'Listen carefully', run: (c) => { bondNpc(c, 8); gain(c, { stats: { smarts: 2 } }); return { text: `You listen. ${n(c).given} squeezes your hand. "Good. That's my kid."`, art: scene(c, 'home', 'happy', 'happy') }; } },
        { label: 'Ask about the devils', run: (c) => { bondNpc(c, 4); gain(c, { stats: { resolve: 2, sanity: -1 } }); return { text: `${n(c).given} hesitates, then tells you the truth: devils are fears made flesh, and the more people fear them, the stronger they get.`, art: scene(c, 'home', 'sad', 'scared') }; } },
        { label: 'Hug them', show: (c) => c.s.age < 14, run: (c) => { bondNpc(c, 12); gain(c, { stats: { sanity: 4 } }); return { text: `You throw your arms around ${n(c).given}, who holds you very tight for a very long time.`, art: scene(c, 'home', 'love', 'happy', ['hearts']) }; } },
        { label: 'Storm off', run: (c) => { bondNpc(c, -10); gain(c, { stats: { resolve: 2 } }); return { text: `"You don't understand anything!" You slam your door. Later, you hear ${them(n(c).gender)} crying in the kitchen.`, art: scene(c, 'home', 'sad', 'angry') }; } },
      ],
    },
  },
};

register(meet, interact, companion, confession, dateNight, jealousy, betrayal, proposal, rivalInsult, rivalAttack, parentTalk);
