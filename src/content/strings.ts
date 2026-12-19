/**
 * Content hook. The engine only ever emits keys ('event.street_ambush', 'fear.fire').
 * Put narrative text here (or load a JSON per language) — anything missing falls back
 * to showing the raw key, which is intentional for v1: no event prose ships.
 *
 * Only interface labels (stat names, buttons) are filled in so the game is usable.
 */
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
  'action.socialize': 'Socialize',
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
  // devils (fear concepts)
  'fear.insects': 'the Swarm Devil',
  'fear.rot': 'the Rot Devil',
  'fear.dark_water': 'the Drowning Devil',
  'fear.needles': 'the Needle Devil',
  'fear.dogs': 'the Hound Devil',
  'fear.heights': 'the Vertigo Devil',
  'fear.fire': 'the Ember Devil',
  'fear.firearms': 'the Bullet Devil',
  'fear.disease': 'the Plague Devil',
  'fear.falling': 'the Plummet Devil',
  'fear.war': 'the Siege Devil',
  'fear.death': 'the Grave Devil',
  'fear.darkness': 'the Lightless Devil',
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

export function t(key: string): string {
  return STRINGS[key] ?? key;
}
