import type { Pose, StatKey } from '../../core/types';

/** One hunt option: [label, stat checked ('flee' ends the hunt), difficulty mod, success text, failure text]. */
export type HuntOpt = [label: string, stat: StatKey | 'flee', mod: number, ok: string, bad: string];

export interface HuntStage {
  bg: string;
  pose: Pose;
  text: string;
  opts: [HuntOpt, HuntOpt, HuntOpt];
}

/** A sighting option: [label, success text, failure text]. */
export type SightOpt = [label: string, ok: string, bad: string];

/**
 * Everything that makes one devil unique. {price} in voice lines is replaced with the
 * contract price; {you} with the player's given name.
 */
export interface DevilStory {
  key: string;
  epithet: string;
  lair: string;
  sighting: { text: string; observe: SightOpt; flee: SightOpt; approach: SightOpt };
  voice: { greet: string; accept: string; haggleOk: string; haggleBad: string; refuse: string; sacrifice: string };
  hunt: [HuntStage, HuntStage, HuntStage];
  win: string;
  loss: string;
  ambush: string;
}
