/**
 * Content hook. The engine only ever emits keys ('event.street_ambush', 'fear.fire').
 * Put narrative text here (or load a JSON per language) — anything missing falls back
 * to showing the raw key, which is intentional for v1: no event prose ships.
 *
 * Only interface labels (stat names, buttons) are filled in so the game is usable.
 */
import { NEW_CANON } from '../story/devils/canonAll';
import { MINOR_DEVILS } from '../story/devils/roster2';

export const STRINGS: Record<string, string> = {
  // stats & resources
  'stat.health': 'Health',
  'stat.sanity': 'Sanity',
  'stat.strength': 'Strength',
  'stat.smarts': 'Smarts',
  'stat.looks': 'Looks',
  'stat.resolve': 'Resolve',
  'res.money': 'Money',
  'res.lifespan': 'Lifespan',
  'res.blood': 'Blood',
  'res.notoriety': 'Notoriety',
  // species
  'species.human': 'Human',
  'species.hybrid': 'Hybrid',
  'species.fiend': 'Fiend',
  // actions
  'action.study': 'Study',
  'action.train': 'Train',
  'action.work': 'Work hard',
  'action.rest': 'Rest',
  'action.therapy': 'Therapy',
  'action.drinkBlood': 'Drink blood',
  'action.gamble': 'Gamble',
  'action.quitJob': 'Quit job',
  // careers
  'track.civilian': 'Civilian job',
  'track.hunter_private': 'Private hunter',
  'track.hunter_public': 'Public bureau hunter',
  'track.none': 'Unemployed',
  // body
  'part.leftEye': 'L eye',
  'part.rightEye': 'R eye',
  'part.leftArm': 'L arm',
  'part.rightArm': 'R arm',
  'part.leftLeg': 'L leg',
  'part.rightLeg': 'R leg',
  'part.taste': 'Taste',
  'part.hearing': 'Hearing',
  'partName.leftEye': 'left eye',
  'partName.rightEye': 'right eye',
  'partName.leftArm': 'left arm',
  'partName.rightArm': 'right arm',
  'partName.leftLeg': 'left leg',
  'partName.rightLeg': 'right leg',
  'partName.taste': 'sense of taste',
  'partName.hearing': 'hearing',
  // payments
  'pay.lifespan': 'Lifespan',
  'pay.bodyPart': 'Body part',
  'pay.memories': 'Memories',
  'pay.sanity': 'Sanity',
  'pay.bloodTithe': 'Blood tithe/yr',
  // requirement reasons
  'req.age': 'too young',
  'req.energy': 'no energy',
  'req.money': 'no money',
  'req.employed': 'no job',
  'req.species': 'wrong species',
  'req.relationship': 'no one',
  'req.hunter': 'hunters only',
  'req.education': 'education',
  'req.stats': 'stats too low',
  'req.already': 'current job',
  'req.blacklist': 'blacklisted',
  'req.duplicate': 'signed',
  'req.part': 'part gone',
  'req.contracted': 'contracted to you',
  'req.unavailable': 'not available',
  'req.prison': 'in prison',
  'req.target': 'no target',
  'req.offer': 'no offer',
  // devils (one unique devil per fear)
  'fear.vending': 'the Vending Machine Devil',
  'fear.umbrella': 'the Umbrella Devil',
  'fear.hounds': 'the Hound Devil',
  'fear.needles': 'the Needle Devil',
  'fear.elevator': 'the Elevator Devil',
  'fear.ringing': 'the Ringing Devil',
  'fear.vertigo': 'the Vertigo Devil',
  'fear.drowning': 'the Drowning Devil',
  'fear.last_train': 'the Last Train Devil',
  'fear.mirror': 'the Mirror Devil',
  'fear.ember': 'the Ember Devil',
  'fear.plague': 'the Plague Devil',
  'fear.tremor': 'the Tremor Devil',
  'fear.air_raid': 'the Air Raid Devil',
  'fear.grave': 'the Grave Devil',
  'fear.blackout': 'the Blackout Devil',
  // canon devils (rare, one of a kind, never drawn)
  'fear.control': 'the Control Devil',
  'fear.war': 'the War Devil',
  'fear.chainsaw': 'the Chainsaw Devil',
  'fear.gun': 'the Gun Devil',
  'fear.darkness': 'the Darkness Devil',
  'fear.death': 'the Death Devil',
  'fear.famine': 'the Famine Devil',
  'fear.future': 'the Future Devil',
  'fear.fox': 'the Fox Devil',
  'fear.ghost': 'the Ghost Devil',
  'fear.angel': 'the Angel Devil',
  'fear.curse': 'the Curse Devil',
  // contract prices (used in event text)
  'price.lifespan': 'years off your life',
  'price.bodyPart': 'a piece of your body',
  'price.memories': 'some of your memories',
  'price.sanity': 'a piece of your mind',
  'price.bloodTithe': 'blood, every year, forever',
  // ranks
  'rank.civ.0': 'Clerk',
  'rank.civ.1': 'Analyst',
  'rank.civ.2': 'Manager',
  'rank.civ.3': 'Director',
  'rank.priv.0': 'Freelance Hunter',
  'rank.priv.1': 'Licensed Contractor',
  'rank.priv.2': 'Veteran Freelancer',
  'rank.pub.4': 'Fourth-Class Hunter',
  'rank.pub.3': 'Third-Class Hunter',
  'rank.pub.2': 'Second-Class Hunter',
  'rank.pub.1': 'First-Class Hunter',
  'rank.pub.special': 'Special Division Hunter',
  // edu
  'edu.0': 'None',
  'edu.1': 'Primary',
  'edu.2': 'Secondary',
  'edu.3': 'Higher',
};

for (const d of MINOR_DEVILS) STRINGS[d.key] = d.name;
for (const c of NEW_CANON) STRINGS[c.key] = c.name;

export function t(key: string): string {
  return STRINGS[key] ?? key;
}
