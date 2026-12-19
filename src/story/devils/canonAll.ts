import { CANON_D } from './canonD';
import { CANON_E } from './canonE';
import type { CanonSpec } from './canonSpec';

/** Every canon devil written with the compact spec (the original twelve are hand-built). */
export const NEW_CANON: CanonSpec[] = [...CANON_D, ...CANON_E];
