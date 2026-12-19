/** All game data types. Every user-facing thing is a key (string id), never prose. */

export const STAT_KEYS = ['health', 'sanity', 'strength', 'smarts', 'looks', 'resolve'] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type Stats = Record<StatKey, number>;

export type Species = 'human' | 'hybrid' | 'fiend';
export type LifeStage = 'infant' | 'child' | 'teen' | 'adult' | 'elder';

export const BODY_PARTS = ['leftEye', 'rightEye', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg', 'taste', 'hearing'] as const;
export type BodyPart = (typeof BODY_PARTS)[number];
export const LIMB_PARTS = ['leftEye', 'rightEye', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'] as const;
export type LimbPart = (typeof LIMB_PARTS)[number];

export type DeathCause =
  | 'death.health'
  | 'death.lifespan'
  | 'death.sanity'
  | 'death.combat'
  | 'death.contract'
  | 'death.blood_starved'
  | 'death.event';

/** A devil, generated from a fear concept. `fear` (1-100) drives everything else. */
export interface Devil {
  id: string;
  concept: string; // e.g. 'fear.fire' — a key, text supplied by content layer
  fear: number; // 1..100
  hp: number;
  power: number;
}

export type Payment =
  | { kind: 'lifespan'; years: number }
  | { kind: 'bodyPart'; part: BodyPart }
  | { kind: 'memories'; amount: number }
  | { kind: 'sanity'; amount: number }
  | { kind: 'bloodTithe'; perYear: number };

export interface ContractOffer {
  devil: Devil;
  power: number; // combat power granted
  payment: Payment;
}

export interface Contract {
  devilId: string;
  concept: string;
  fear: number;
  power: number;
  payment: Payment;
  signedAge: number;
}

export type CareerTrack = 'none' | 'civilian' | 'hunter_private' | 'hunter_public';

export interface Career {
  track: CareerTrack;
  rank: number; // 0-based index into the track's rank table
  performance: number; // 0..100
  years: number;
}

export type RelationRole = 'parent' | 'buddy' | 'partner' | 'devil_companion';

export interface Relationship {
  id: string;
  role: RelationRole;
  bond: number; // 0..100
  alive: boolean;
}

/** Numeric changes produced by an action/event, shown by the UI next to the key. */
export interface Deltas {
  stats?: Partial<Stats>;
  money?: number;
  lifespan?: number;
  blood?: number;
  notoriety?: number;
}

export interface LogEntry {
  age: number;
  key: string; // 'event.street_ambush', 'action.train', 'hunt.win', ...
  deltas?: Deltas;
  ref?: string; // optional extra key (devil concept, body part, career rank...)
}

export type Education = 0 | 1 | 2 | 3; // none, primary, secondary, academy/university

export interface GameState {
  version: number;
  seed: number;
  rng: number; // current RNG state
  age: number;
  alive: boolean;
  causeOfDeath?: DeathCause;
  species: Species;
  stats: Stats;
  money: number;
  lifespan: number;
  blood: number; // 0..100, matters for hybrid/fiend
  notoriety: number; // 0..100
  bodyParts: Record<BodyPart, boolean>;
  contracts: Contract[];
  career: Career;
  education: Education;
  relationships: Relationship[];
  devilsSlain: number;
  fearSlain: number; // sum of fear of slain devils (score)
  bestRank: number;
  energy: number;
  /** Generated each year; consumed by actions. */
  offers: ContractOffer[];
  targets: Devil[];
  flags: Record<string, boolean>;
  counters: Record<string, number>;
  nextId: number;
  log: LogEntry[];
}

/** Commands the UI can dispatch. */
export type Command =
  | { type: 'ageUp' }
  | { type: 'action'; id: ActionId }
  | { type: 'signContract'; index: number }
  | { type: 'hunt'; index: number }
  | { type: 'applyJob'; track: CareerTrack };

export type ActionId =
  | 'study'
  | 'train'
  | 'work'
  | 'rest'
  | 'therapy'
  | 'socialize'
  | 'drinkBlood'
  | 'gamble'
  | 'quitJob';

export interface Availability {
  ok: boolean;
  reason?: string; // key such as 'req.age', 'req.energy', 'req.money'
}
