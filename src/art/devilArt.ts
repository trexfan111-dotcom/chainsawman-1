/**
 * Sixteen hand-designed devils, one per roster concept. Each draws on the 320×180 scene
 * canvas, centred near x=160 with feet on y≈172. Poses are applied by `devilSvg`.
 */
import { NEW_CANON } from '../story/devils/canonAll';
import type { Pose } from '../core/types';
import { MINOR_DEVILS } from '../story/devils/roster2';
import { minorDevilSvg } from './minorArt';

const MINOR = new Map(MINOR_DEVILS.map((d) => [d.key, d]));

type Draw = (a: string, dead: boolean) => string;

const eye = (x: number, y: number, r: number, c: string, dead: boolean) =>
  dead
    ? `<path d="M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}" stroke="${c}" stroke-width="${Math.max(1.5, r / 2)}" stroke-linecap="round"/>`
    : `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="${c}" opacity=".18"/>`;

const teeth = (x1: number, x2: number, y: number, h: number, n: number, c = '#f3efe6') => {
  const w = (x2 - x1) / n;
  let d = `M${x1} ${y}`;
  for (let i = 0; i < n; i++) d += ` L${x1 + w * (i + 0.5)} ${y + h} L${x1 + w * (i + 1)} ${y}`;
  return `<path d="${d} Z" fill="${c}"/>`;
};

export const DEVIL_HUE: Record<string, number> = {
  'fear.vending': 140, 'fear.umbrella': 220, 'fear.hounds': 25, 'fear.needles': 185, 'fear.elevator': 45, 'fear.ringing': 50,
  'fear.vertigo': 270, 'fear.drowning': 195, 'fear.last_train': 30, 'fear.mirror': 200, 'fear.ember': 18, 'fear.plague': 90,
  'fear.tremor': 35, 'fear.air_raid': 0, 'fear.grave': 260, 'fear.blackout': 55,
  // canon devils (censored)
  'fear.control': 350, 'fear.war': 10, 'fear.chainsaw': 25, 'fear.gun': 40, 'fear.darkness': 270, 'fear.death': 0,
  'fear.famine': 60, 'fear.future': 300, 'fear.fox': 35, 'fear.ghost': 200, 'fear.angel': 50, 'fear.curse': 280,
};

/** Canon devils are never drawn: a static-filled censor block stands in their place. */
export const CENSORED = new Set(['fear.control', 'fear.war', 'fear.chainsaw', 'fear.gun', 'fear.darkness', 'fear.death', 'fear.famine', 'fear.future', 'fear.fox', 'fear.ghost', 'fear.angel', 'fear.curse', ...NEW_CANON.map((c) => c.key)]);
for (const c of NEW_CANON) DEVIL_HUE[c.key] = c.hue;

function censored(key: string, pose: Pose): string {
  const hue = DEVIL_HUE[key] ?? 0;
  const glow = pose === 'attack' ? '#ff2a2a' : `hsl(${hue} 85% 55%)`;
  const lines = Array.from({ length: 22 }, (_, i) => `<rect x="${104 + ((i * 37) % 9)}" y="${30 + i * 6}" width="${112 - ((i * 53) % 30)}" height="2" fill="#fff" opacity="${0.05 + ((i * 17) % 10) / 70}"/>`).join('');
  const block = `
    <rect x="100" y="26" width="120" height="146" fill="#050505" stroke="${glow}" stroke-width="2"/>
    ${lines}
    <rect x="96" y="80" width="128" height="26" fill="#000"/>
    <text x="160" y="98" text-anchor="middle" font-family="monospace" font-weight="700" font-size="15" fill="${glow}" letter-spacing="3">CENSORED</text>
    <rect x="106" y="46" width="34" height="8" fill="${glow}" opacity=".35"/><rect x="178" y="140" width="30" height="6" fill="${glow}" opacity=".3"/>
    <circle cx="160" cy="100" r="88" fill="${glow}" opacity=".07"/>`;
  switch (pose) {
    case 'attack':
      return `<g transform="translate(160 172) scale(1.12) translate(-160 -172)">${block}<rect x="88" y="60" width="144" height="4" fill="${glow}" opacity=".6"/><rect x="92" y="130" width="140" height="3" fill="${glow}" opacity=".5"/></g>`;
    case 'dead':
      return `<g opacity=".75" transform="translate(0 60) rotate(80 160 150) scale(.8)">${block}</g><ellipse cx="160" cy="172" rx="90" ry="8" fill="#5a0d0d" opacity=".7"/>`;
    case 'hurt':
      return `<g transform="rotate(6 160 172)">${block}<path d="M110 40 L210 160 M210 50 L120 165" stroke="#fff" stroke-width="2" opacity=".5"/></g>`;
    case 'hidden':
      return `<g opacity=".4">${block}</g>`;
    default:
      return block;
  }
}

const DEVILS: Record<string, Draw> = {
  'fear.vending': (a, d) => `
    <path d="M132 150 Q122 162 110 172 M142 152 L136 172 M178 152 L184 172 M188 150 Q198 162 210 172" stroke="#222" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="122" y="40" width="76" height="114" rx="6" fill="#2a2f33" stroke="#11161a" stroke-width="3"/>
    <rect x="130" y="48" width="60" height="28" rx="3" fill="${a}" opacity=".9"/>
    ${eye(148, 62, 4, '#fff', d)}${eye(172, 62, 4, '#fff', d)}
    ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${132 + c * 14}" y="${84 + r * 14}" width="10" height="10" rx="2" fill="#6b1b1b"/>`).join('')).join('')}
    <rect x="134" y="128" width="52" height="18" rx="4" fill="#100"/>${teeth(134, 186, 128, 9, 7)}${teeth(134, 186, 146, -7, 7)}
    <circle cx="105" cy="70" r="6" fill="#c33"/><circle cx="218" cy="92" r="6" fill="#36c"/><circle cx="104" cy="112" r="5" fill="#cc3"/>`,

  'fear.umbrella': (a, d) => `
    <path d="M160 108 L156 160 Q150 170 140 172 L160 172 Q166 164 164 108 Z" fill="#d8c2a8"/>
    <path d="M70 100 Q90 30 160 24 Q230 30 250 100 Q232 90 214 102 Q196 88 178 102 Q160 88 142 102 Q124 88 106 102 Q88 88 70 100 Z" fill="#0f0f14" stroke="#2c2c38" stroke-width="2"/>
    ${[96, 128, 160, 192, 224].map((x) => `<path d="M160 26 Q${(x + 160) / 2} 60 ${x} 100" stroke="#3a3a48" stroke-width="2" fill="none"/>`).join('')}
    <ellipse cx="160" cy="64" rx="16" ry="12" fill="#fff"/>${eye(160, 64, 7, a, d)}<circle cx="160" cy="64" r="3" fill="#000"/>
    <path d="M154 100 Q150 130 176 136 Q196 140 200 158 Q192 146 176 146 Q146 142 150 102 Z" fill="#d23a5a"/>
    <path d="M160 24 L160 10 Q170 6 168 16" stroke="#333" stroke-width="3" fill="none"/>`,

  'fear.hounds': (a, d) => `
    ${[110, 124, 138, 152, 168, 182, 196, 210, 222].map((x, i) => `<path d="M${x} 136 L${x + (i % 2 ? 6 : -6)} 158 L${x + (i % 2 ? 2 : -2)} 172" stroke="#3b2a20" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}
    <ellipse cx="168" cy="122" rx="70" ry="26" fill="#5a4030"/>
    ${[130, 160, 190].map((x) => `<path d="M${x} 100 L${x} 144" stroke="#2a1c14" stroke-width="1.5" stroke-dasharray="3 3"/>`).join('')}
    <path d="M232 112 Q262 96 266 120 Q250 116 238 128 Z" fill="#5a4030"/><path d="M238 108 Q250 90 262 92" stroke="#5a4030" stroke-width="6" fill="none"/>
    <path d="M96 96 Q70 92 60 112 Q66 140 96 140 Q114 136 118 118 Q114 100 96 96 Z" fill="#6a4a36"/>
    <path d="M70 96 L62 74 L82 92 Z M100 94 L104 70 L112 96 Z" fill="#4a3426"/>
    ${eye(80, 108, 3.5, a, d)}${eye(98, 104, 3.5, a, d)}${eye(108, 114, 2.5, a, d)}
    <path d="M58 118 Q80 146 116 128 L114 122 Q84 134 62 114 Z" fill="#200"/>${teeth(62, 114, 118, 7, 8)}`,

  'fear.needles': (a, d) => `
    <path d="M140 172 L146 120 L174 120 L180 172 Z" fill="#e9eef0"/>
    <path d="M130 124 Q132 88 160 84 Q188 88 190 124 Z" fill="#f4f8fa"/>
    ${Array.from({ length: 9 }, (_, i) => { const ang = -150 + i * 15; const r = 70; const x = 130 + Math.cos((ang * Math.PI) / 180) * r; const y = 100 + Math.sin((ang * Math.PI) / 180) * r; return `<line x1="134" y1="104" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="#cfd8dc" stroke-width="4"/><line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x + (x - 134) * 0.15).toFixed(0)}" y2="${(y + (y - 104) * 0.15).toFixed(0)}" stroke="${a}" stroke-width="1.5"/>`; }).join('')}
    ${Array.from({ length: 9 }, (_, i) => { const ang = -30 - i * 15; const r = 70; const x = 190 + Math.cos((ang * Math.PI) / 180) * r; const y = 100 + Math.sin((ang * Math.PI) / 180) * r; return `<line x1="186" y1="104" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="#cfd8dc" stroke-width="4"/>`; }).join('')}
    <ellipse cx="160" cy="64" rx="22" ry="25" fill="#f0e2d2"/>
    ${[52, 60, 68, 76].map((y, i) => `<rect x="${138 + (i % 2) * 4}" y="${y}" width="${40 - (i % 2) * 6}" height="6" fill="#efe9d8" transform="rotate(${i % 2 ? 8 : -6} 160 ${y})"/>`).join('')}
    ${eye(166, 66, 4.5, a, d)}
    <path d="M140 42 L180 42 L176 30 L144 30 Z" fill="#fff"/><path d="M157 32 h6 v3 h3 v6 h-3 v3 h-6 v-3 h-3 v-6 h3 z" fill="#d33"/>`,

  'fear.elevator': (a, d) => `
    <path d="M150 10 L150 30 M170 10 L170 30" stroke="#555" stroke-width="3"/>
    <rect x="112" y="30" width="96" height="140" rx="4" fill="#8d8f93" stroke="#55585c" stroke-width="3"/>
    <rect x="132" y="12" width="56" height="16" rx="3" fill="#111"/><text x="160" y="25" text-anchor="middle" font-family="monospace" font-size="13" fill="${a}">-13</text>
    <path d="M120 40 L158 40 L158 166 L120 166 Z" fill="#b5b8bd"/><path d="M162 40 L200 40 L200 166 L162 166 Z" fill="#b5b8bd"/>
    <path d="M136 52 L184 52 L184 158 L136 158 Z" fill="#0b0b0e"/>
    ${eye(150, 80, 5, a, d)}${eye(170, 80, 5, a, d)}
    ${teeth(136, 184, 52, 10, 6)}${teeth(136, 184, 158, -10, 6)}
    <path d="M136 120 Q100 110 86 132 M184 120 Q220 110 236 132" stroke="#c9b6a3" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M86 132 l-8 6 M86 132 l-2 9 M236 132 l8 6 M236 132 l2 9" stroke="#c9b6a3" stroke-width="3" stroke-linecap="round"/>`,

  'fear.ringing': (a, d) => `
    ${[1, 2, 3].map((i) => `<path d="M${226 + i * 14} ${60 - i * 6} Q${240 + i * 16} 90 ${226 + i * 14} ${120 + i * 6}" stroke="${a}" stroke-width="2" fill="none" opacity="${0.8 - i * 0.2}"/>`).join('')}
    <path d="M150 168 Q110 164 104 120 Q96 60 140 34 Q196 8 224 60 Q240 98 212 124 Q196 140 196 156 Q194 176 168 172 Q156 170 150 168 Z" fill="#e7b9a2" stroke="#b57f68" stroke-width="3"/>
    <path d="M150 140 Q130 120 136 88 Q146 56 180 58 Q206 64 204 92 Q200 110 184 118 Q170 124 174 140" stroke="#b57f68" stroke-width="6" fill="none"/>
    <path d="M172 96 Q164 104 168 116" stroke="#7a4a3a" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${eye(180, 92, 4, a, d)}
    <path d="M158 172 L156 182" stroke="#555" stroke-width="2"/>
    <path d="M134 176 Q136 150 158 150 Q180 150 182 176 Z" fill="#a8873b" stroke="#6d5622" stroke-width="2" transform="translate(-24 -16)"/>`,

  'fear.vertigo': (a, d) => {
    const spiral = (cx: number) => `<path d="M${cx} 52 m0 0 a2 2 0 0 1 4 0 a4 4 0 0 1 -8 0 a6 6 0 0 1 12 0 a8 8 0 0 1 -16 0" stroke="${a}" stroke-width="2" fill="none"/>`;
    return `
    <path d="M150 90 L120 128 L104 172 M170 90 L204 132 L222 172" stroke="#5a4785" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M152 70 L74 52 L40 20 M168 70 L248 58 L290 30" stroke="#5a4785" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M146 64 L174 64 L170 100 L150 100 Z" fill="#5a4785"/>
    <ellipse cx="160" cy="50" rx="18" ry="22" fill="#e9e1f2"/>
    ${d ? eye(153, 52, 4, '#333', true) + eye(167, 52, 4, '#333', true) : spiral(151) + spiral(167)}
    <path d="M152 64 Q160 70 168 64" stroke="#333" stroke-width="2" fill="none"/>`;
  },

  'fear.drowning': (a, d) => `
    <path d="M160 52 Q100 60 40 150 Q60 120 70 170 Q90 120 104 172 Q120 110 136 172 L184 172 Q200 110 216 172 Q230 120 250 170 Q260 120 280 150 Q220 60 160 52 Z" fill="#0d2230"/>
    ${[50, 74, 250, 276].map((x) => `<path d="M${x} 150 l-5 -10 m5 10 l0 -12 m0 12 l5 -10" stroke="#cfe3e8" stroke-width="2" stroke-linecap="round"/>`).join('')}
    <path d="M140 96 Q138 140 132 172 L188 172 Q182 140 180 96 Z" fill="#d7e6ea"/>
    <ellipse cx="160" cy="78" rx="18" ry="22" fill="#dde9ec"/>
    ${eye(153, 78, 3, a, d)}${eye(167, 78, 3, a, d)}
    <path d="M154 90 Q160 93 166 90" stroke="#6a8a94" stroke-width="1.5" fill="none"/>
    <path d="M142 62 Q160 44 178 62 Q172 54 160 56 Q148 54 142 62 Z" fill="#0d2230"/>
    <path d="M0 160 Q40 154 80 160 T160 160 T240 160 T320 160 L320 180 L0 180 Z" fill="#081620" opacity=".85"/>`,

  'fear.last_train': (a, d) => `
    <path d="M60 172 L120 120 M260 172 L200 120 M90 172 L230 172" stroke="#555" stroke-width="3"/>
    <path d="M96 168 L96 70 Q96 30 160 28 Q224 30 224 70 L224 168 Z" fill="#c9cdd2" stroke="#7f858c" stroke-width="3"/>
    <rect x="96" y="110" width="128" height="10" fill="${a}"/>
    <path d="M112 50 Q160 40 208 50 L204 92 L116 92 Z" fill="#141a22"/>
    ${eye(128, 136, 10, '#fff7c2', d)}${eye(192, 136, 10, '#fff7c2', d)}
    <rect x="140" y="128" width="40" height="26" rx="3" fill="#111"/>${teeth(140, 180, 128, 8, 6)}${teeth(140, 180, 154, -8, 6)}
    <path d="M124 70 L124 60 M196 70 L196 60" stroke="${a}" stroke-width="3"/>${eye(140, 70, 3, a, d)}${eye(180, 70, 3, a, d)}`,

  'fear.mirror': (a, d) => `
    <path d="M128 172 L136 118 L150 120 L146 172 Z M174 172 L170 120 L184 118 L192 172 Z" fill="#9fc4d6" stroke="#e8f4fa" stroke-width="1.5"/>
    <path d="M120 120 L130 70 L160 62 L190 70 L200 120 L176 128 L160 118 L144 128 Z" fill="#b9d8e6" stroke="#f0fbff" stroke-width="2"/>
    <path d="M130 70 L104 118 L96 140 M190 70 L216 118 L226 140" stroke="#cfe6f0" stroke-width="8" stroke-linecap="round"/>
    <path d="M140 24 L180 24 L186 50 L174 64 L146 64 L134 50 Z" fill="#d7ebf3" stroke="#fff" stroke-width="2"/>
    <path d="M146 30 L160 60 M176 28 L158 46 L142 46" stroke="#7fa3b5" stroke-width="1.2"/>
    ${eye(150, 42, 3.5, a, d)}${eye(170, 42, 3.5, a, d)}
    <path d="M150 54 Q160 60 170 54" stroke="#335" stroke-width="2" fill="none"/>
    <path d="M140 90 L180 100 M150 76 L156 116" stroke="#fff" stroke-width="1" opacity=".7"/>`,

  'fear.ember': (a, d) => `
    <path d="M118 172 L126 120 Q110 100 116 70 Q130 40 160 40 Q190 40 204 70 Q210 100 194 120 L202 172 Z" fill="#1c1210"/>
    <path d="M126 120 L144 96 L136 80 M194 120 L176 100 L188 82 M150 140 L160 120 L172 142 M140 60 L160 74 L182 58" stroke="${a}" stroke-width="3" fill="none"/>
    <path d="M116 80 L78 112 L70 140 M204 80 L242 112 L250 140" stroke="#1c1210" stroke-width="14" stroke-linecap="round"/>
    <path d="M70 140 L66 150 M250 140 L254 150" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
    <path d="M140 42 Q136 14 150 4 Q152 22 160 30 Q166 10 178 6 Q176 26 182 42 Z" fill="${a}" opacity=".9"/>
    <path d="M148 40 Q150 24 158 18 Q160 30 168 36 Z" fill="#ffd36b"/>
    <rect x="140" y="66" width="14" height="10" rx="2" fill="${d ? '#333' : '#ffb347'}"/><rect x="166" y="66" width="14" height="10" rx="2" fill="${d ? '#333' : '#ffb347'}"/>`,

  'fear.plague': (a, d) => `
    <path d="M160 80 Q90 20 40 50 Q30 100 80 120 Q110 126 156 100 Z" fill="#6f6a55"/>
    <path d="M160 80 Q230 20 280 50 Q290 100 240 120 Q210 126 164 100 Z" fill="#6f6a55"/>
    <path d="M150 100 Q100 120 80 160 Q120 160 156 116 Z M170 100 Q220 120 240 160 Q200 160 164 116 Z" fill="#5a5644"/>
    ${[[70, 60], [96, 80], [62, 96], [250, 60], [224, 80], [258, 96], [110, 140], [210, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${a}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3" fill="${a}"/>`).join('')}
    <ellipse cx="160" cy="118" rx="14" ry="42" fill="#3e3a2c"/>
    <ellipse cx="160" cy="70" rx="15" ry="17" fill="#d9cbb2"/>
    ${eye(154, 70, 2.6, '#222', d)}${eye(166, 70, 2.6, '#222', d)}<path d="M154 80 Q160 84 166 80" stroke="#553" stroke-width="1.5" fill="none"/>
    <path d="M152 54 Q140 30 128 28 M168 54 Q180 30 192 28" stroke="#3e3a2c" stroke-width="2" fill="none"/>
    ${Array.from({ length: 16 }, (_, i) => `<circle cx="${40 + ((i * 53) % 240)}" cy="${20 + ((i * 37) % 150)}" r="1.5" fill="${a}" opacity=".6"/>`).join('')}`,

  'fear.tremor': (a, d) => `
    <path d="M40 140 Q40 70 160 64 Q280 70 280 140 Q220 160 160 158 Q100 160 40 140 Z" fill="#4e4f55" stroke="#2e2f33" stroke-width="3"/>
    <path d="M80 96 L120 110 L150 92 L196 116 L236 98 M100 130 L140 120 L170 138 L220 124" stroke="#2a2b2f" stroke-width="3" fill="none"/>
    <path d="M96 100 l10 -4 M200 104 l8 6" stroke="#ddd" stroke-width="2" stroke-dasharray="6 4"/>
    <path d="M40 120 Q10 90 30 60 Q50 70 44 92 Q60 80 70 90 Q60 110 40 120 Z M280 120 Q310 90 290 60 Q270 70 276 92 Q260 80 250 90 Q260 110 280 120 Z" fill="#5d5e64" stroke="#2e2f33" stroke-width="2"/>
    ${[70, 100, 130, 190, 220, 250].map((x) => `<path d="M${x} 150 L${x - 12} 172" stroke="#3e3f44" stroke-width="7" stroke-linecap="round"/>`).join('')}
    <path d="M140 70 L134 46 M180 70 L186 46" stroke="#3e3f44" stroke-width="4"/>${eye(134, 44, 5, a, d)}${eye(186, 44, 5, a, d)}
    <path d="M136 146 L184 146" stroke="#1a1a1d" stroke-width="5"/>${teeth(138, 182, 146, -5, 6, '#bbb')}`,

  'fear.air_raid': (a, d) => `
    <path d="M20 70 L140 86 L180 86 L300 70 L300 82 L180 100 L140 100 L20 82 Z" fill="#3c3f38" stroke="#22241f" stroke-width="2"/>
    <path d="M60 76 L64 92 M100 80 L104 96 M220 80 L216 96 M260 76 L256 92" stroke="#22241f" stroke-width="2"/>
    <path d="M136 80 Q140 140 160 152 Q180 140 184 80 Z" fill="#4a4d44" stroke="#22241f" stroke-width="2"/>
    <path d="M144 80 L130 30 L190 30 L176 80 Z" fill="#8d2a22"/><ellipse cx="160" cy="30" rx="30" ry="8" fill="#111"/>
    ${[0, 1, 2].map((i) => `<path d="M${136 - i * 8} ${22 - i * 6} Q160 ${12 - i * 8} ${184 + i * 8} ${22 - i * 6}" stroke="${a}" stroke-width="2" fill="none" opacity="${0.8 - i * 0.25}"/>`).join('')}
    ${eye(150, 52, 3.5, '#ffd', d)}${eye(170, 52, 3.5, '#ffd', d)}
    ${[120, 150, 170, 200].map((x, i) => `<g transform="translate(${x} ${112 + (i % 2) * 14})"><ellipse rx="6" ry="11" fill="#2a2a26"/><path d="M-6 -8 L-10 -16 L10 -16 L6 -8" fill="#55574e"/><circle cy="4" r="2.5" fill="${a}"/></g>`).join('')}`,

  'fear.grave': (a, d) => `
    <path d="M110 172 Q118 110 132 80 L188 80 Q202 110 210 172 Z" fill="#1a1720"/>
    <path d="M132 86 L100 140 L96 160 M188 86 L220 140 L224 160" stroke="#1a1720" stroke-width="12" stroke-linecap="round"/>
    <path d="M90 162 l-6 8 m6 -8 l0 10 m0 -10 l6 8 M230 162 l-6 8 m6 -8 l0 10 m0 -10 l6 8" stroke="#bfb6a8" stroke-width="2" stroke-linecap="round"/>
    <path d="M136 86 L136 40 Q136 16 160 16 Q184 16 184 40 L184 86 Z" fill="#8b8778" stroke="#5c594e" stroke-width="2"/>
    <path d="M146 44 L174 44 M150 54 L170 54 M146 64 L174 64 M152 72 L168 72" stroke="#5c594e" stroke-width="2"/>
    <path d="M150 26 L158 52 L154 80" stroke="#4d4a40" stroke-width="1.5" fill="none"/>
    ${eye(152, 34, 3, a, d)}${eye(168, 34, 3, a, d)}
    ${[60, 250].map((x) => `<path d="M${x} 172 l-4 -14 m4 14 l2 -16 m-2 16 l7 -12" stroke="#bfb6a8" stroke-width="2.5" stroke-linecap="round"/>`).join('')}`,

  'fear.blackout': (a, d) => `
    <path d="M160 0 L160 26" stroke="#333" stroke-width="1.5"/>
    <path d="M152 26 h16 v8 h-16 z" fill="#555"/>
    <circle cx="160" cy="44" r="12" fill="${d ? '#333' : '#fff6c9'}"/><circle cx="160" cy="44" r="40" fill="${d ? 'transparent' : a}" opacity=".18"/><circle cx="160" cy="44" r="80" fill="${d ? 'transparent' : a}" opacity=".08"/>
    <path d="M160 70 Q140 72 138 96 Q136 110 146 116 Q120 126 116 172 L204 172 Q200 126 174 116 Q184 110 182 96 Q180 72 160 70 Z" fill="#000" stroke="#fff" stroke-width="1.2" stroke-opacity=".5"/>
    ${d ? '' : `<circle cx="153" cy="94" r="1.6" fill="#fff"/><circle cx="167" cy="94" r="1.6" fill="#fff"/>`}`,
};

/** A devil in a pose, as SVG markup (no wrapper). */
export function devilSvg(key: string, pose: Pose = 'idle'): string {
  if (CENSORED.has(key)) return censored(key, pose);
  const minor = MINOR.get(key);
  if (minor) return minorDevilSvg(minor, pose);
  const draw = DEVILS[key];
  if (!draw) return '';
  const accent = `hsl(${DEVIL_HUE[key] ?? 0} 85% 60%)`;
  const dead = pose === 'dead';
  const body = draw(dead ? '#555' : pose === 'attack' ? '#ff3b3b' : accent, dead);
  switch (pose) {
    case 'attack':
      return `<g transform="translate(160 172) scale(1.12) translate(-160 -172) rotate(-3 160 120)">${body}</g>`;
    case 'hurt':
      return `<g transform="rotate(7 160 172)">${body}<path d="M120 60 L200 140 M200 70 L130 150" stroke="#fff" stroke-width="2" opacity=".5"/></g>`;
    case 'dead':
      return `<g opacity=".7" transform="translate(0 40) rotate(78 160 150) scale(.85)">${body}</g><ellipse cx="160" cy="172" rx="80" ry="7" fill="#5a0d0d" opacity=".6"/>`;
    case 'hidden':
      return `<g opacity=".35">${body}</g>`;
    case 'offer':
      return `<g>${body}</g><circle cx="160" cy="110" r="70" fill="${accent}" opacity=".08"/>`;
    default:
      return body;
  }
}

export const DEVIL_KEYS = [...Object.keys(DEVILS), ...CENSORED, ...MINOR.keys()];
for (const d of MINOR_DEVILS) DEVIL_HUE[d.key] = d.hue;
