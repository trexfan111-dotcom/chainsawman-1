/** All game data types. */

export const STAT_KEYS = ['health', 'sanity', 'strength', 'smarts', 'looks', 'resolve'] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type Stats = Record<StatKey, number>;

export type Species = 'human' | 'hybrid' | 'fiend';
export type LifeStage = 'infant' | 'child' | 'teen' | 'adult' | 'elder';
export type Gender = 'f' | 'm';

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
  | 'death.murdered'
  | 'death.event';

/** A devil as it appears in a fight or an offer. `id` is its roster key, e.g. 'fear.hounds'. */
export interface Devil {
  id: string;
  concept: string; // same as id
  fear: number; // 1..100
  hp: number;
  power: number;
}

/** Persistent state of one roster devil in this life's world. */
export interface DevilRecord {
  status: 'free' | 'contracted' | 'slain';
  fear: number;
  known?: boolean; // weakness learned during a sighting → hunting bonus
  offended?: boolean; // you refused or cheated it → harsher prices
  returnsAt?: number; // age at which a slain devil is reborn
}

export type Payment =
  | { kind: 'lifespan'; years: number }
  | { kind: 'bodyPart'; part: BodyPart }
  | { kind: 'memories'; amount: number }
  | { kind: 'sanity'; amount: number }
  | { kind: 'bloodTithe'; perYear: number };

export interface ContractOffer {
  devil: Devil;
  power: number;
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
  rank: number;
  performance: number;
  years: number;
}

export type RelationRole = 'parent' | 'child' | 'friend' | 'partner' | 'spouse' | 'ex' | 'rival' | 'devil_companion';

/** Personality. Also used for devil temperaments, so traits can resonate. */
export type MentalTrait =
  | 'kind' | 'jealous' | 'violent' | 'ambitious' | 'shy' | 'cheerful' | 'cold'
  | 'bold' | 'cunning' | 'reckless' | 'calm' | 'loyal' | 'cruel';
export type Trait = MentalTrait;

export type PhysicalTrait = 'tall' | 'short' | 'athletic' | 'frail' | 'stocky' | 'scarred' | 'freckled' | 'glasses' | 'tattooed' | 'pierced' | 'eyepatch';

/**
 * A contract's lasting mark on your life. It shapes scenes (echo lines, extra options),
 * lets the devil come back with demands, and lets you call on its power.
 */
export interface Mark {
  devil: string;
  age: number;
  severity: 1 | 2 | 3;
  /** Grows when you defy the devil; it comes back harder. */
  anger: number;
  /** Paid with memories: the person you forgot. */
  forgot?: string;
  /** Paid with lifespan: the age you now know you will die. */
  deathAge?: number;
}

/** A named person (or companion devil) in the player's life. */
export interface Relationship {
  id: string;
  role: RelationRole;
  /** -100 (hatred) .. 100 (devotion). */
  bond: number;
  alive: boolean;
  given: string;
  family: string;
  gender: Gender;
  /** Their age = player's age + ageOffset. */
  ageOffset: number;
  look: number; // portrait seed
  trait: Trait;
  metAge: number;
  intimate?: boolean;
  /** Erased from your memory by a contract. */
  forgotten?: boolean;
  /** Under the Control Devil's command. */
  obedient?: boolean;
}

/** Body zones for the injury diagram. */
export type Zone = 'head' | 'torso' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg';
export type WoundKind = 'cut' | 'bruise' | 'fracture' | 'burn' | 'bite' | 'stab' | 'concussion' | 'puncture';

/** A wound that heals over time. Severity 1 (light) to 3 (critical). */
export interface Wound {
  zone: Zone;
  kind: WoundKind;
  severity: 1 | 2 | 3;
  age: number; // when you got it
  cause: string; // short text: 'the Hound Devil', 'a rival's knife'
}

/** A multi-year story arc in progress. */
export interface ArcState {
  id: string;
  chapter: number;
  nextAge: number;
  vars: SceneVars;
  done?: boolean;
}

export interface Deltas {
  stats?: Partial<Stats>;
  money?: number;
  lifespan?: number;
  blood?: number;
  notoriety?: number;
}

export interface LogEntry {
  age: number;
  key: string;
  deltas?: Deltas;
  ref?: string;
  /** Story entries carry their own prose. */
  title?: string;
  text?: string;
}

export type Education = 0 | 1 | 2 | 3;

export type Mood = 'neutral' | 'happy' | 'angry' | 'sad' | 'scared' | 'smirk' | 'love' | 'dead' | 'shy';
export type Pose = 'idle' | 'attack' | 'hurt' | 'dead' | 'hidden' | 'offer';

/** Serialisable description of a scene picture; the art layer draws it. */
export interface ArtSpec {
  bg: string; // location key
  devil?: string; // roster key
  pose?: Pose;
  /** 'player', a relationship id, or 'stranger' with look/gender given inline. */
  actors?: { id: string; mood?: Mood; look?: number; gender?: Gender }[];
  fx?: string[]; // 'slash' | 'claws' | 'blood' | 'hearts' | 'fade' | 'rain' | 'fire' | 'sparks' | 'cuffs'
}

export type SceneVars = Record<string, string | number>;

export interface SceneStart {
  scenario: string;
  vars: SceneVars;
}

export interface SceneResult {
  title: string;
  text: string;
  art: ArtSpec;
  deltas?: Deltas;
  next: string | null;
}

export interface SceneState extends SceneStart {
  stage: string;
  phase: 'choice' | 'result';
  result?: SceneResult;
  step: number;
}

export interface GameState {
  version: number;
  seed: number;
  rng: number;
  given: string;
  family: string;
  gender: Gender;
  look: number;
  age: number;
  alive: boolean;
  causeOfDeath?: DeathCause;
  species: Species;
  stats: Stats;
  money: number;
  lifespan: number;
  blood: number;
  notoriety: number;
  bodyParts: Record<BodyPart, boolean>;
  contracts: Contract[];
  career: Career;
  education: Education;
  relationships: Relationship[];
  devils: Record<string, DevilRecord>;
  devilsSlain: number;
  fearSlain: number;
  bestRank: number;
  energy: number;
  offers: ContractOffer[];
  targets: Devil[];
  flags: Record<string, boolean>;
  counters: Record<string, number>;
  nextId: number;
  log: LogEntry[];
  scene: SceneState | null;
  sceneQueue: SceneStart[];
  prisonUntil?: number;
  marks: Mark[];
  wounds: Wound[];
  arcs: ArcState[];
  /** The city you live in (CityId). Older saves have none: treated as Tokyo. */
  city?: string;
}

export type Command =
  | { type: 'ageUp' }
  | { type: 'action'; id: ActionId }
  | { type: 'pursue'; index: number }
  | { type: 'hunt'; index: number }
  | { type: 'interact'; id: string }
  | { type: 'applyJob'; track: CareerTrack }
  | { type: 'choose'; option: number }
  | { type: 'continue' }
  | { type: 'travel'; city: string }
  | { type: 'explore' };

export type ActionId = 'study' | 'train' | 'work' | 'rest' | 'therapy' | 'drinkBlood' | 'gamble' | 'quitJob';

export interface Availability {
  ok: boolean;
  reason?: string;
}
