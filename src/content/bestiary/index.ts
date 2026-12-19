/** Every data-driven devil, grouped by the city it haunts. */
import type { BeastDef } from '../../core/bestiary';
import { KYOTO } from './kyoto';
import { NAGOYA } from './nagoya';
import { SAPPORO, SENDAI } from './north';
import { OSAKA } from './osaka';
import { FUKUOKA, NAHA } from './south';
import { TOKYO } from './tokyo';
import { YOKOHAMA } from './yokohama';
import { WAVE2 } from './wave2';

export const BEASTS: BeastDef[] = [...TOKYO, ...YOKOHAMA, ...NAGOYA, ...KYOTO, ...OSAKA, ...SAPPORO, ...SENDAI, ...FUKUOKA, ...NAHA, ...WAVE2];
