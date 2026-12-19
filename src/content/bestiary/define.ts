import type { BeastDef, Body, Home, PassiveKind, Tier } from '../../core/bestiary';
import type { MentalTrait, StatKey } from '../../core/types';

type Atk = [name: string, text: string];
type Pas = [name: string, text: string, kind: PassiveKind, stat?: StatKey];

/** Compact authoring: one call per devil. Key is prefixed with "fear.". */
export const city =
  (home: Home) =>
  (key: string, name: string, tier: Tier, body: Body, hue: number, temper: MentalTrait, lair: string, look: string, habit: string, attack: Atk, passive: Pas, extra: Partial<BeastDef> = {}): BeastDef => ({
    key: `fear.${key}`,
    name: `the ${name} Devil`,
    tier,
    home,
    body,
    hue,
    temper,
    lair,
    look,
    habit,
    attack,
    passive,
    ...extra,
  });
