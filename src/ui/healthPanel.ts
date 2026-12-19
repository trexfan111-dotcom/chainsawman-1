/** Health & injuries panel: a body diagram coloured by wounds, vitals, and a wound list. */
import type { GameState, Zone } from '../core/types';
import { SEVERITY_LABEL, WOUND_LABEL, ZONE_LABEL, zoneSeverity } from '../core/wounds';
import { t } from '../content/strings';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const SEV_COLOR = ['#3f7d56', '#d4a03a', '#d9622b', '#c4121c'];

function zoneFill(s: GameState, z: Zone): string {
  return SEV_COLOR[zoneSeverity(s, z)];
}

/** Front-facing body silhouette; lost limbs are drawn as dashed outlines. */
function bodySvg(s: GameState): string {
  const bp = s.bodyParts;
  const limb = (present: boolean, z: Zone, d: string) =>
    present ? `<path d="${d}" fill="${zoneFill(s, z)}" stroke="#0008" stroke-width="1.5"/>` : `<path d="${d}" fill="none" stroke="#c4121c" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  const eyes = `<circle cx="54" cy="24" r="2.6" fill="${bp.leftEye ? '#111' : '#c4121c'}"/><circle cx="66" cy="24" r="2.6" fill="${bp.rightEye ? '#111' : '#c4121c'}"/>` +
    (!bp.leftEye ? '<path d="M51 21 l6 6 M57 21 l-6 6" stroke="#c4121c" stroke-width="1.6"/>' : '') + (!bp.rightEye ? '<path d="M63 21 l6 6 M69 21 l-6 6" stroke="#c4121c" stroke-width="1.6"/>' : '');
  const bleeding = s.stats.health < 30 ? '<circle cx="60" cy="78" r="3" fill="#8a0d12"/><path d="M60 81 q-2 8 0 12 q2 -4 0 -12" fill="#8a0d12"/>' : '';
  return `<svg class="bodymap" viewBox="0 0 120 220" aria-label="body diagram">
    <ellipse cx="60" cy="24" rx="16" ry="19" fill="${zoneFill(s, 'head')}" stroke="#0008" stroke-width="1.5"/>${eyes}
    <path d="M40 46 Q60 40 80 46 L84 112 Q60 122 36 112 Z" fill="${zoneFill(s, 'torso')}" stroke="#0008" stroke-width="1.5"/>${bleeding}
    ${limb(bp.leftArm, 'leftArm', 'M40 48 L26 52 L16 108 L26 110 L34 66 Z')}
    ${limb(bp.rightArm, 'rightArm', 'M80 48 L94 52 L104 108 L94 110 L86 66 Z')}
    ${limb(bp.leftLeg, 'leftLeg', 'M38 112 L58 116 L54 208 L40 208 Z')}
    ${limb(bp.rightLeg, 'rightLeg', 'M82 112 L62 116 L66 208 L80 208 Z')}
    ${s.wounds.map((w, i) => woundMark(w.zone, w.kind, i)).join('')}
  </svg>`;
}

const ZONE_POS: Record<Zone, [number, number]> = { head: [60, 14], torso: [60, 80], leftArm: [22, 86], rightArm: [98, 86], leftLeg: [48, 170], rightLeg: [72, 170] };

function woundMark(z: Zone, kind: string, i: number): string {
  const [x, y] = ZONE_POS[z];
  const ox = x + ((i * 7) % 11) - 5, oy = y + ((i * 13) % 15) - 7;
  if (kind === 'fracture') return `<path d="M${ox - 5} ${oy - 4} l4 3 l-3 2 l5 4" stroke="#fff" stroke-width="1.4" fill="none"/>`;
  if (kind === 'burn') return `<circle cx="${ox}" cy="${oy}" r="4" fill="#ff8a3a" opacity=".85"/>`;
  if (kind === 'bite' || kind === 'puncture') return `<circle cx="${ox - 2}" cy="${oy}" r="1.3" fill="#fff"/><circle cx="${ox + 2}" cy="${oy}" r="1.3" fill="#fff"/><circle cx="${ox}" cy="${oy + 3}" r="1.3" fill="#fff"/>`;
  if (kind === 'concussion') return `<path d="M${ox - 4} ${oy} q4 -6 8 0" stroke="#fff" stroke-width="1.4" fill="none"/>`;
  return `<path d="M${ox - 4} ${oy - 3} L${ox + 4} ${oy + 3}" stroke="#fff" stroke-width="1.6"/>`;
}

function vitals(s: GameState): string {
  const h = Math.max(0, Math.min(100, s.stats.health));
  const circ = 2 * Math.PI * 30;
  const col = h < 25 ? '#c4121c' : h < 50 ? '#d9622b' : h < 75 ? '#d4a03a' : '#3fae6a';
  const status = h < 12 ? 'Dying' : h < 30 ? 'Critical' : h < 55 ? 'Wounded' : h < 80 ? 'Bruised' : 'Healthy';
  const bpm = Math.round(60 + (100 - h) * 0.7 + (100 - s.stats.sanity) * 0.2);
  return `<div class="vitals">
    <svg viewBox="0 0 80 80" class="ring"><circle cx="40" cy="40" r="30" fill="none" stroke="#2c2326" stroke-width="8"/>
      <circle cx="40" cy="40" r="30" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(circ * h) / 100} ${circ}" transform="rotate(-90 40 40)"/>
      <text x="40" y="44" text-anchor="middle" font-family="monospace" font-weight="700" font-size="16" fill="${col}">${Math.round(h)}</text></svg>
    <div class="vit-text"><b style="color:${col}">${status}</b>
      <small>Pulse ${bpm} bpm${s.species !== 'human' ? ` · Blood ${Math.round(s.blood)}%` : ''}</small>
      <svg viewBox="0 0 100 20" class="ekg"><path d="M0 10 L30 10 L35 ${10 - Math.min(9, h / 10)} L40 ${10 + Math.min(9, h / 10)} L45 10 L70 10 L75 ${10 - Math.min(9, h / 10)} L80 ${10 + Math.min(9, h / 10)} L85 10 L100 10" stroke="${col}" stroke-width="1.5" fill="none"/></svg>
    </div>
  </div>`;
}

export function healthPanel(s: GameState): string {
  const lost = (['leftEye', 'rightEye', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg', 'taste', 'hearing'] as const).filter((p) => !s.bodyParts[p]);
  const list = s.wounds.length
    ? s.wounds
        .slice()
        .sort((a, b) => b.severity - a.severity)
        .map((w) => `<li><i class="sev s${w.severity}">${SEVERITY_LABEL[w.severity]}</i> <b>${WOUND_LABEL[w.kind]}</b>, ${ZONE_LABEL[w.zone].toLowerCase()}<small>From ${esc(t(w.cause))} at age ${w.age} · heals in about ${w.severity} year${w.severity > 1 ? 's' : ''} (faster if you rest)</small></li>`)
        .join('')
    : '<li class="none">No open wounds.</li>';
  const lostList = lost.length ? `<p class="lost">Lost forever: ${lost.map((p) => t('partName.' + p)).join(', ')}</p>` : '';
  return `<div class="health">
    <h3>Health & injuries</h3>
    <div class="health-grid">${bodySvg(s)}<div>${vitals(s)}<ul class="wounds">${list}</ul>${lostList}</div></div>
    <div class="legend">${['Fine', 'Light', 'Serious', 'Critical'].map((l, i) => `<span><i style="background:${SEV_COLOR[i]}"></i>${l}</span>`).join('')}</div>
  </div>`;
}
