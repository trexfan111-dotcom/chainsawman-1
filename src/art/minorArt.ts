/**
 * Designs for the fifty minor devils: a silhouette per body type, varied per devil by
 * seed (eyes, mouth, horns, spikes, limbs), coloured by its hue.
 */
import type { Body, MinorDevil } from '../story/devils/roster2';
import { artRng } from './util';

const eyeRow = (cx: number, cy: number, n: number, r: number, c: string, dead: boolean) =>
  Array.from({ length: n }, (_, i) => {
    const x = cx + (i - (n - 1) / 2) * r * 3.2;
    return dead
      ? `<path d="M${x - r} ${cy - r} L${x + r} ${cy + r} M${x + r} ${cy - r} L${x - r} ${cy + r}" stroke="${c}" stroke-width="2"/>`
      : `<circle cx="${x}" cy="${cy}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${cy}" r="${r * 2.2}" fill="${c}" opacity=".15"/>`;
  }).join('');

const jaw = (cx: number, cy: number, w: number, teeth: number) => {
  const step = w / teeth;
  let top = `M${cx - w / 2} ${cy}`;
  for (let i = 0; i < teeth; i++) top += ` L${cx - w / 2 + step * (i + 0.5)} ${cy + 7} L${cx - w / 2 + step * (i + 1)} ${cy}`;
  return `<path d="M${cx - w / 2} ${cy - 2} Q${cx} ${cy + 22} ${cx + w / 2} ${cy - 2} Z" fill="#120606"/><path d="${top} Z" fill="#f0ece2"/>`;
};

function body(kind: Body, col: string, dark: string, r: ReturnType<typeof artRng>): string {
  switch (kind) {
    case 'humanoid': {
      const tall = r.int(0, 20);
      return `<path d="M${130 - r.int(0, 8)} 172 L136 ${100 - tall} Q160 ${84 - tall} 184 ${100 - tall} L${190 + r.int(0, 8)} 172 Z" fill="${dark}"/>
        <path d="M136 ${108 - tall} L${100 - r.int(0, 20)} ${150 - r.int(0, 30)} M184 ${108 - tall} L${220 + r.int(0, 20)} ${150 - r.int(0, 30)}" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
        <ellipse cx="160" cy="${72 - tall}" rx="${18 + r.int(0, 6)}" ry="${22 + r.int(0, 6)}" fill="${col}"/>`;
    }
    case 'beast':
      return `<ellipse cx="170" cy="124" rx="${70 + r.int(0, 15)}" ry="30" fill="${dark}"/>${[110, 140, 200, 230].map((x) => `<path d="M${x} 140 L${x - 4} 172" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>`).join('')}
        <ellipse cx="96" cy="108" rx="30" ry="26" fill="${col}"/><path d="M240 118 Q280 96 270 80" stroke="${dark}" stroke-width="7" fill="none"/>`;
    case 'bird':
      return `<path d="M160 100 Q90 50 30 70 Q90 90 140 120 Z M160 100 Q230 50 290 70 Q230 90 180 120 Z" fill="${dark}"/>
        <ellipse cx="160" cy="118" rx="26" ry="38" fill="${col}"/><path d="M152 92 L160 108 L168 92 Z" fill="#e2b33a"/><path d="M150 156 L146 172 M170 156 L174 172" stroke="#e2b33a" stroke-width="3"/>`;
    case 'swarm':
      return Array.from({ length: 70 }, () => `<ellipse cx="${r.int(70, 250)}" cy="${r.int(60, 170)}" rx="${r.int(3, 7)}" ry="${r.int(2, 4)}" fill="${r.next() < 0.5 ? col : dark}" transform="rotate(${r.int(0, 180)} 160 120)"/>`).join('') +
        `<ellipse cx="160" cy="96" rx="30" ry="24" fill="${dark}" opacity=".85"/>`;
    case 'blob':
      return `<path d="M80 172 Q60 110 110 80 Q160 50 210 80 Q260 110 240 172 Z" fill="${col}"/><path d="M100 172 Q90 130 120 110" stroke="${dark}" stroke-width="5" fill="none" opacity=".5"/>
        ${Array.from({ length: 6 }, () => `<circle cx="${r.int(100, 220)}" cy="${r.int(100, 160)}" r="${r.int(4, 10)}" fill="${dark}" opacity=".4"/>`).join('')}`;
    case 'serpent':
      return `<path d="M40 165 Q90 130 130 160 Q170 190 200 140 Q230 90 190 70" stroke="${dark}" stroke-width="26" fill="none" stroke-linecap="round"/>
        <path d="M40 165 Q90 130 130 160 Q170 190 200 140 Q230 90 190 70" stroke="${col}" stroke-width="10" fill="none" stroke-dasharray="6 10"/><ellipse cx="184" cy="66" rx="30" ry="22" fill="${col}"/>`;
    case 'floating':
      return `<ellipse cx="160" cy="88" rx="${48 + r.int(0, 14)}" ry="44" fill="${col}" opacity=".9"/>
        ${Array.from({ length: 7 }, (_, i) => `<path d="M${120 + i * 13} 120 Q${116 + i * 13 + r.int(-10, 10)} 150 ${124 + i * 13} 176" stroke="${col}" stroke-width="4" fill="none" opacity=".6"/>`).join('')}
        <ellipse cx="160" cy="88" rx="70" ry="60" fill="${col}" opacity=".08"/>`;
    case 'insect':
      return `<ellipse cx="160" cy="130" rx="26" ry="40" fill="${dark}"/><path d="M160 104 Q90 60 70 110 Q110 120 150 112 Z M160 104 Q230 60 250 110 Q210 120 170 112 Z" fill="${col}" opacity=".55"/>
        ${[0, 1, 2].map((i) => `<path d="M140 ${118 + i * 14} L104 ${130 + i * 16} M180 ${118 + i * 14} L216 ${130 + i * 16}" stroke="${dark}" stroke-width="4"/>`).join('')}<ellipse cx="160" cy="88" rx="20" ry="18" fill="${dark}"/>`;
    case 'object':
    default:
      return `<rect x="118" y="${40 + r.int(0, 20)}" width="84" height="${110 - r.int(0, 20)}" rx="${r.int(2, 30)}" fill="${col}" stroke="${dark}" stroke-width="4"/>
        <rect x="132" y="${56 + r.int(0, 20)}" width="56" height="22" rx="4" fill="${dark}"/>
        <path d="M128 172 L136 ${150 - r.int(0, 10)} M192 172 L184 ${150 - r.int(0, 10)}" stroke="${dark}" stroke-width="6"/>`;
  }
}

const HEAD: Record<Body, [number, number]> = {
  humanoid: [160, 68], beast: [96, 104], bird: [160, 100], swarm: [160, 94], blob: [160, 110], serpent: [184, 62], floating: [160, 84], insect: [160, 86], object: [160, 66],
};

export function minorDevilSvg(d: MinorDevil, pose: string): string {
  const r = artRng(parseInt(d.key.split('').map((c) => c.charCodeAt(0)).join('').slice(0, 9), 10));
  const col = `hsl(${d.hue} 45% 38%)`;
  const dark = `hsl(${d.hue} 40% 14%)`;
  const glow = pose === 'attack' ? '#ff3b3b' : `hsl(${(d.hue + 180) % 360} 90% 65%)`;
  const dead = pose === 'dead';
  const [hx, hy] = HEAD[d.body];
  const eyes = eyeRow(hx, hy - 2, r.int(1, 4), r.int(2, 5), dead ? '#666' : glow, dead);
  const mouth = d.body === 'swarm' ? '' : jaw(hx, hy + 12, r.int(18, 34), r.int(4, 8));
  const horns = r.next() < 0.5 ? `<path d="M${hx - 14} ${hy - 16} Q${hx - 26} ${hy - 40} ${hx - 34} ${hy - 46} Q${hx - 18} ${hy - 34} ${hx - 6} ${hy - 20} Z M${hx + 14} ${hy - 16} Q${hx + 26} ${hy - 40} ${hx + 34} ${hy - 46} Q${hx + 18} ${hy - 34} ${hx + 6} ${hy - 20} Z" fill="${dark}"/>` : '';
  const spikes = r.next() < 0.4 ? Array.from({ length: 6 }, (_, i) => `<path d="M${110 + i * 20} ${120 - (i % 2) * 6} l6 -18 l6 18 Z" fill="${dark}"/>`).join('') : '';
  const art = `${body(d.body, col, dark, r)}${spikes}${horns}${eyes}${mouth}`;
  switch (pose) {
    case 'attack': return `<g transform="translate(160 172) scale(1.12) translate(-160 -172) rotate(-3 160 120)">${art}</g>`;
    case 'hurt': return `<g transform="rotate(7 160 172)">${art}<path d="M120 60 L200 140 M200 70 L130 150" stroke="#fff" stroke-width="2" opacity=".5"/></g>`;
    case 'dead': return `<g opacity=".7" transform="translate(0 40) rotate(78 160 150) scale(.85)">${art}</g><ellipse cx="160" cy="172" rx="80" ry="7" fill="#5a0d0d" opacity=".6"/>`;
    case 'hidden': return `<g opacity=".35">${art}</g>`;
    case 'offer': return `<g>${art}</g><circle cx="160" cy="110" r="70" fill="${glow}" opacity=".07"/>`;
    default: return art;
  }
}
