/**
 * The data-driven devils: every one exists once per world and haunts one city. Their
 * stories, marks and art are assembled from their own details. Details the entry does
 * not spell out (sign, weakness, burden) are chosen per devil from its body type and
 * passive, so no two read alike.
 */
import { PASSIVE, registerKits, TIER_FEAR, TIER_WEIGHT, type BeastDef, type Body } from '../../core/bestiary';
import type { MentalTrait } from '../../core/types';
import { hashStr } from '../../content/hash';
import { BEASTS } from '../../content/bestiary';

export type { Body };

export interface MinorDevil {
  key: string;
  name: string;
  fear: [number, number];
  weight: number;
  temper: MentalTrait;
  lair: string;
  body: Body;
  hue: number;
  look: string;
  sign: string;
  habit: string;
  weak: string;
  burden: string;
}

const SIGNS: Record<Body, string[]> = {
  beast: ['claw marks appear on doors overnight', 'dogs refuse to walk down certain streets', 'heavy breathing comes from the dark between buildings'],
  swarm: ['a sound like rain starts on a clear day', 'things go missing a crumb at a time', 'the walls start to rustle'],
  insect: ['husks pile up in corners', 'a clicking starts inside the walls', 'something skitters across the ceiling at night'],
  bird: ['feathers fall from an empty sky', 'every bird in the district goes silent', 'shadows of wings cross the street with nothing above'],
  serpent: ['long tracks appear in the mud', 'drains start to hiss', 'shed skins turn up in strange places'],
  blob: ['a smell of rot hangs over one block', 'puddles move when nobody is looking', 'the ground goes soft underfoot'],
  floating: ['the air turns cold for no reason', 'lights flicker in a slow rhythm', 'people hear their names whispered from above'],
  humanoid: ['a stranger is seen in the same place every night, never moving', 'footsteps follow people home', 'a figure appears at the edge of every photograph'],
  object: ['machines start running on their own at night', 'metal groans with no wind', 'something hums just below hearing'],
};
const WEAK: Record<Body, string[]> = {
  beast: ['it is blind on one side', 'it panics at the sound of bells', 'it never attacks from the front', 'its legs are weaker than they look'],
  swarm: ['it scatters in bright light', 'smoke confuses it', 'it has one queen hiding at its centre', 'it cannot cross salt'],
  insect: ['its shell cracks in the cold', 'it is sluggish before dawn', 'its joints are soft', 'it follows vibration, not sight'],
  bird: ['it cannot fly in heavy rain', 'it circles three times before it strikes', 'it hates its own reflection', 'sudden noise sends it up and away'],
  serpent: ['it is slow in the cold', 'its head is its only weak point', 'it must surface to breathe', 'it cannot turn quickly'],
  blob: ['fire boils it away', 'its core is a single hard knot', 'it cannot climb', 'salt burns it'],
  floating: ['it has to stay near its anchor', 'iron disrupts it', 'it is weaker in daylight', 'it cannot cross a threshold uninvited'],
  humanoid: ['it hesitates before it kills', 'it cannot lie', 'it is vain and can be goaded', 'it never looks behind itself'],
  object: ['it has a seam where it was made', 'it cannot move while watched', 'water ruins its insides', 'it hums just before it strikes'],
};
const BURDEN: Record<string, string> = {
  armor: 'Your skin is harder and colder than it was. Hugs feel like they happen to someone else.',
  regen: 'Wounds close too quickly and itch with something that is not quite healing.',
  allies: 'Things follow you now. You are never really alone, and never really unwatched.',
  sense: 'You can never fully relax. Some part of you is always listening.',
  tracking: 'You notice everything: footprints, scents, the way people move. It is exhausting.',
  dread: 'People and animals keep their distance. Something in you frightens them.',
  lifesteal: 'You are hungry after every fight, for something that is not food.',
  calm: 'Fear reaches you slowly now. So do joy and grief.',
  income: 'Money comes to you from places you do not ask about. Debts you never signed for follow it.',
  deathward: 'You have died, technically. You are not supposed to still be here, and some part of you knows it.',
  gift: 'You are more than you were, and you are never quite sure the change was yours.',
};

const pick = <T,>(key: string, salt: string, xs: T[]) => xs[hashStr(key + salt) % xs.length];

function toMinor(b: BeastDef): MinorDevil {
  return {
    key: b.key,
    name: b.name,
    fear: TIER_FEAR[b.tier],
    weight: TIER_WEIGHT[b.tier],
    temper: b.temper,
    lair: b.lair ?? 'street_night',
    body: b.body,
    hue: b.hue,
    look: b.look,
    sign: b.sign ?? pick(b.key, 'sign', SIGNS[b.body]),
    habit: b.habit,
    weak: b.weak ?? pick(b.key, 'weak', WEAK[b.body]),
    burden: b.burden ?? BURDEN[b.passive[2]],
  };
}

export const MINOR_DEVILS: MinorDevil[] = BEASTS.map(toMinor);

registerKits(Object.fromEntries(BEASTS.map((b) => [b.key, { tier: b.tier, home: b.home, attack: b.attack, passive: b.passive }])));
void PASSIVE;
