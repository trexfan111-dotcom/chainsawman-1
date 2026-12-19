/**
 * Event illustrations, drawn as SVG in code: original, resolution-independent,
 * and with no image files to license. artFor(key, ref, seed) returns an <svg> string.
 * Scenes are 320×180, built from a tinted backdrop, seeded particles, and a motif.
 */
import { backgroundSvg, fxSvg } from '../art/backgrounds';
import { devilSvg } from '../art/devilArt';
import { DEVIL_STORIES } from '../story';
import { hashStr } from './hash';

type Motif = (c: string) => string;

// ---------- devil concept glyphs (centred on 0,0, ~36px) ----------
const GLYPHS: Record<string, (c: string) => string> = {
  'fear.insects': (c) => `<ellipse rx="6" ry="10" fill="${c}"/><circle cy="-13" r="4" fill="${c}"/>${[-6, 0, 6].map((y) => `<path d="M-6 ${y} L-15 ${y - 5} M6 ${y} L15 ${y - 5}" stroke="${c}" stroke-width="2"/>`).join('')}`,
  'fear.rot': (c) => `<path d="M-14 -6 Q0 -18 14 -6 L14 4 Q11 14 8 4 Q5 16 0 4 Q-5 16 -8 4 Q-11 14 -14 4 Z" fill="${c}"/>`,
  'fear.dark_water': (c) => `<path d="M0 -16 C9 -4 11 4 0 12 C-11 4 -9 -4 0 -16Z" fill="${c}"/><path d="M-16 16 q4 -4 8 0 t8 0 t8 0 t8 0" stroke="${c}" stroke-width="2" fill="none"/>`,
  'fear.needles': (c) => `<path d="M-14 14 L12 -12" stroke="${c}" stroke-width="3"/><ellipse cx="13" cy="-13" rx="3" ry="5" transform="rotate(45 13 -13)" fill="none" stroke="${c}" stroke-width="2"/>`,
  'fear.dogs': (c) => `<circle r="10" fill="${c}"/><path d="M-10 -4 L-14 -18 L-3 -9 Z M10 -4 L14 -18 L3 -9 Z" fill="${c}"/><path d="M-4 6 L0 10 L4 6" stroke="#000" stroke-width="2" fill="none"/>`,
  'fear.heights': (c) => `<path d="M-16 -14 L-16 16 M-16 -14 L4 -14" stroke="${c}" stroke-width="3" fill="none"/><path d="M8 -6 L8 12 M2 6 L8 12 L14 6" stroke="${c}" stroke-width="3" fill="none"/>`,
  'fear.fire': (c) => `<path d="M0 -18 C10 -6 13 2 9 10 C6 17 -6 17 -9 10 C-13 2 -7 -4 0 -18Z" fill="${c}"/><path d="M0 -4 C4 2 5 6 3 10 C1 13 -2 13 -3 10 C-5 6 -3 2 0 -4Z" fill="#000" opacity=".5"/>`,
  'fear.firearms': (c) => `<path d="M-5 14 L-5 -3 Q0 -18 5 -3 L5 14 Z" fill="${c}"/><rect x="-6" y="10" width="12" height="5" fill="#000" opacity=".4"/>`,
  'fear.disease': (c) => `<circle r="9" fill="${c}"/>${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="0" x2="0" y2="-15" stroke="${c}" stroke-width="2" transform="rotate(${i * 45})"/><circle cy="-15" r="2.5" fill="${c}" transform="rotate(${i * 45})"/>`).join('')}`,
  'fear.falling': (c) => `<circle cy="-10" r="4" fill="${c}"/><path d="M0 -6 L0 6 M-8 -2 L8 -2 M0 6 L-6 14 M0 6 L6 14" stroke="${c}" stroke-width="2.5"/><path d="M-14 -16 L-14 -4 M14 -16 L14 -4" stroke="${c}" stroke-width="1.5" opacity=".6"/>`,
  'fear.war': (c) => `<path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="${c}" stroke-width="4"/><path d="M-16 -10 L-10 -16 M16 -10 L10 -16" stroke="${c}" stroke-width="3"/>`,
  'fear.death': (c) => `<path d="M-12 -2 A12 12 0 1 1 12 -2 L12 6 L6 8 L6 14 L-6 14 L-6 8 L-12 6 Z" fill="${c}"/><circle cx="-5" cy="-2" r="3.5" fill="#000"/><circle cx="5" cy="-2" r="3.5" fill="#000"/>`,
  'fear.darkness': (c) => `<circle r="15" fill="#000" stroke="${c}" stroke-width="2"/><circle r="9" fill="none" stroke="${c}" stroke-width="1" opacity=".5"/><circle r="2" fill="${c}"/>`,
};

const CONCEPT_HUE: Record<string, number> = {
  'fear.insects': 80, 'fear.rot': 60, 'fear.dark_water': 200, 'fear.needles': 180, 'fear.dogs': 25, 'fear.heights': 210,
  'fear.fire': 15, 'fear.firearms': 40, 'fear.disease': 100, 'fear.falling': 230, 'fear.war': 0, 'fear.death': 280, 'fear.darkness': 260,
};

// ---------- figures ----------
const person = (x: number, y: number, s: number, c: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-34" r="10" fill="${c}"/><path d="M-16 0 Q-15 -20 0 -22 Q15 -20 16 0 Z" fill="${c}"/></g>`;

function devil(c: string, concept?: string): string {
  const glyph = concept && GLYPHS[concept] ? `<g transform="translate(160 140)">${GLYPHS[concept](c)}</g>` : '';
  return `
    <path d="M104 182 Q110 112 160 102 Q210 112 216 182 Z" fill="#050304"/>
    <path d="M143 58 Q126 32 116 18 Q140 34 152 52 Z M177 58 Q194 32 204 18 Q180 34 168 52 Z" fill="#050304"/>
    <ellipse cx="160" cy="72" rx="23" ry="26" fill="#050304"/>
    <ellipse cx="150" cy="70" rx="5" ry="3" fill="${c}"/><ellipse cx="170" cy="70" rx="5" ry="3" fill="${c}"/>
    <path d="M146 84 L150 89 L154 84 L158 90 L162 84 L166 90 L170 84 L174 89" stroke="${c}" stroke-width="1.5" fill="none"/>
    ${glyph}`;
}

// ---------- motifs (centred around 160,95) ----------
const M: Record<string, Motif> = {
  devil: (c) => devil(c),
  heart: (c) => `<path d="M160 140 C110 105 118 60 145 62 C155 63 160 72 160 78 C160 72 165 63 175 62 C202 60 210 105 160 140Z" fill="${c}"/>
    <path d="M150 64 Q148 40 136 30 M168 64 Q172 42 186 34 M160 78 L160 40" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  grave: (c) => `<path d="M128 160 L128 80 Q128 50 160 50 Q192 50 192 80 L192 160 Z" fill="#141012" stroke="${c}" stroke-width="3"/>
    <path d="M160 68 L160 112 M146 82 L174 82" stroke="${c}" stroke-width="4"/><rect x="100" y="158" width="120" height="6" fill="${c}" opacity=".5"/>`,
  candle: (c) => `<rect x="150" y="90" width="20" height="65" fill="#d8cfc4"/><path d="M160 60 C168 72 168 82 160 88 C152 82 152 72 160 60Z" fill="${c}"/>
    <circle cx="160" cy="80" r="28" fill="${c}" opacity=".12"/><rect x="132" y="155" width="56" height="6" fill="#3a2f2c"/>`,
  coins: (c) => [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${145 + (i % 2) * 6}" cy="${150 - i * 12}" rx="30" ry="9" fill="${c}" stroke="#000" stroke-opacity=".4"/>`).join('') +
    [0, 1, 2].map((i) => `<ellipse cx="200" cy="${150 - i * 12}" rx="22" ry="7" fill="${c}" stroke="#000" stroke-opacity=".4"/>`).join(''),
  book: (c) => `<path d="M160 70 Q130 58 100 64 L100 140 Q130 134 160 146 Z" fill="#e8e0d4"/><path d="M160 70 Q190 58 220 64 L220 140 Q190 134 160 146 Z" fill="#d8cfc2"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M110 ${80 + i * 12} Q133 ${76 + i * 12} 152 ${84 + i * 12} M168 ${84 + i * 12} Q187 ${76 + i * 12} 210 ${80 + i * 12}" stroke="${c}" stroke-width="2" fill="none"/>`).join('')}`,
  dumbbell: (c) => `<rect x="110" y="92" width="100" height="10" rx="3" fill="#8a8580"/><rect x="100" y="70" width="18" height="54" rx="3" fill="${c}"/><rect x="202" y="70" width="18" height="54" rx="3" fill="${c}"/>
    <rect x="88" y="78" width="12" height="38" rx="3" fill="${c}"/><rect x="220" y="78" width="12" height="38" rx="3" fill="${c}"/>`,
  moon: (c) => `<path d="M175 40 A45 45 0 1 0 205 120 A36 36 0 1 1 175 40Z" fill="${c}"/>${[[110, 50], [95, 110], [225, 60], [130, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${c}"/>`).join('')}`,
  chat: (c) => `<path d="M95 60 h80 a10 10 0 0 1 10 10 v30 a10 10 0 0 1 -10 10 h-50 l-15 14 v-14 h-15 a10 10 0 0 1 -10 -10 v-30 a10 10 0 0 1 10 -10z" fill="${c}"/>
    <path d="M225 85 h-70 a10 10 0 0 0 -10 10 v28 a10 10 0 0 0 10 10 h45 l14 13 v-13 h11 a10 10 0 0 0 10 -10 v-28 a10 10 0 0 0 -10 -10z" fill="#e8e0d4"/>`,
  cross: (c) => `<rect x="145" y="50" width="30" height="90" rx="4" fill="${c}"/><rect x="115" y="80" width="90" height="30" rx="4" fill="${c}"/><circle cx="160" cy="95" r="60" fill="none" stroke="${c}" stroke-width="2" opacity=".4"/>`,
  dice: (c) => `<g transform="rotate(-15 130 100)"><rect x="100" y="70" width="60" height="60" rx="10" fill="#efe7dc"/>${[[115, 85], [145, 115], [130, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`).join('')}</g>
    <g transform="rotate(20 200 105)"><rect x="172" y="78" width="54" height="54" rx="9" fill="#efe7dc"/>${[[186, 92], [212, 92], [186, 118], [212, 118]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#111"/>`).join('')}</g>`,
  briefcase: (c) => `<rect x="105" y="72" width="110" height="74" rx="8" fill="${c}"/><path d="M140 72 v-12 a6 6 0 0 1 6 -6 h28 a6 6 0 0 1 6 6 v12" stroke="${c}" stroke-width="6" fill="none"/><rect x="105" y="100" width="110" height="5" fill="#000" opacity=".3"/>`,
  scroll: (c) => `<rect x="112" y="42" width="96" height="116" rx="4" fill="#e6dccb"/>${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="124" y1="${60 + i * 12}" x2="${196 - (i % 3) * 14}" y2="${60 + i * 12}" stroke="#4a3a34" stroke-width="2"/>`).join('')}
    <circle cx="186" cy="140" r="14" fill="${c}"/><path d="M186 154 q-3 10 0 16 q3 -6 0 -16" fill="${c}"/>
    <path d="M90 60 q12 -10 24 0 t24 0" stroke="#777" stroke-width="5" fill="none" stroke-dasharray="8 4"/>`,
  blood: (c) => `<path d="M160 40 C190 85 196 108 182 128 C172 142 148 142 138 128 C124 108 130 85 160 40Z" fill="${c}"/><ellipse cx="148" cy="104" rx="6" ry="12" fill="#fff" opacity=".25"/>
    <ellipse cx="160" cy="160" rx="50" ry="6" fill="${c}" opacity=".5"/>`,
  limb: (c) => `<path d="M110 120 Q150 100 200 112" stroke="#d8c8b8" stroke-width="22" stroke-linecap="round" fill="none"/>
    <path d="M196 92 L222 134 M222 92 L196 134" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`,
  regrow: (c) => `<path d="M110 120 Q150 100 200 112" stroke="#d8c8b8" stroke-width="22" stroke-linecap="round" fill="none"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${205 + i * 5} ${100 + i * 6} q10 -6 14 4" stroke="${c}" stroke-width="3" fill="none"/>`).join('')}`,
  eye: (c) => `<path d="M90 95 Q160 35 230 95 Q160 155 90 95Z" fill="#e8e0d4"/><circle cx="160" cy="95" r="26" fill="${c}"/><circle cx="160" cy="95" r="11" fill="#000"/><circle cx="168" cy="87" r="4" fill="#fff"/>`,
  star: (c) => `<path d="M160 36 L172 72 L210 72 L180 94 L191 130 L160 108 L129 130 L140 94 L110 72 L148 72Z" fill="${c}"/>` + [100, 130, 190, 220].map((x) => person(x, 176, 0.9, '#050304')).join(''),
  badge: (c) => `<path d="M160 40 L205 56 L205 98 Q205 135 160 155 Q115 135 115 98 L115 56Z" fill="${c}"/><path d="M160 58 L186 68 L186 98 Q186 122 160 136 Q134 122 134 98 L134 68Z" fill="#000" opacity=".35"/>
    <path d="M150 94 L158 104 L174 82" stroke="#fff" stroke-width="5" fill="none"/>`,
  badgeX: (c) => M.badge('#555') + `<path d="M120 50 L200 145 M200 50 L120 145" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`,
  heartBroken: (c) => `<path d="M156 140 C108 105 116 60 143 62 C153 63 158 72 158 78 L150 95 L162 108 L152 125 Z" fill="${c}"/>
    <path d="M166 140 C214 105 206 60 179 62 C169 63 164 72 164 78 L172 95 L160 108 L170 125 Z" fill="${c}" transform="translate(8 4) rotate(6 180 100)"/>`,
  hearts: (c) => `<path d="M130 120 C100 98 105 70 122 71 C128 72 130 77 130 81 C130 77 132 72 138 71 C155 70 160 98 130 120Z" fill="${c}"/>
    <path d="M190 130 C155 104 161 72 181 73 C188 74 190 80 190 84 C190 80 193 74 199 73 C219 72 225 104 190 130Z" fill="${c}" opacity=".8"/>`,
  cap: (c) => `<path d="M160 60 L230 88 L160 116 L90 88Z" fill="#111" stroke="${c}" stroke-width="2"/><path d="M122 101 L122 128 Q160 146 198 128 L198 101" fill="#111" stroke="${c}" stroke-width="2"/>
    <path d="M220 92 L220 128" stroke="${c}" stroke-width="3"/><circle cx="220" cy="132" r="5" fill="${c}"/>`,
  fist: (c) => `<rect x="120" y="70" width="80" height="56" rx="14" fill="${c}"/>${[0, 1, 2].map((i) => `<line x1="${140 + i * 20}" y1="70" x2="${140 + i * 20}" y2="98" stroke="#000" stroke-opacity=".35" stroke-width="3"/>`).join('')}
    <rect x="138" y="126" width="44" height="40" fill="${c}"/>${[0, 1, 2].map((i) => `<path d="M${104 - i * 8} ${80 + i * 14} l-16 0" stroke="${c}" stroke-width="3"/>`).join('')}`,
  rise: (c) => Array.from({ length: 12 }, (_, i) => `<line x1="160" y1="100" x2="160" y2="20" stroke="${c}" stroke-width="2" opacity=".45" transform="rotate(${i * 30} 160 100)"/>`).join('') + person(160, 170, 2, '#050304') +
    `<circle cx="152" cy="98" r="3" fill="${c}"/><circle cx="168" cy="98" r="3" fill="${c}"/>`,
  thermometer: (c) => `<rect x="150" y="40" width="20" height="90" rx="10" fill="#e8e0d4"/><rect x="155" y="70" width="10" height="70" fill="${c}"/><circle cx="160" cy="140" r="18" fill="${c}"/>
    ${[0, 1, 2, 3].map((i) => `<line x1="172" y1="${55 + i * 15}" x2="182" y2="${55 + i * 15}" stroke="#e8e0d4" stroke-width="2"/>`).join('')}`,
  ticket: (c) => `<g transform="rotate(-8 160 95)"><rect x="95" y="65" width="130" height="62" rx="6" fill="${c}"/><circle cx="95" cy="96" r="10" fill="#000"/><circle cx="225" cy="96" r="10" fill="#000"/>
    ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${122 + i * 19}" cy="96" r="7" fill="#000" opacity=".4"/>`).join('')}</g>`,
  document: (c) => `<path d="M118 40 h66 l20 20 v100 h-86z" fill="#e8e0d4"/>${[0, 1, 2, 3, 4].map((i) => `<line x1="130" y1="${70 + i * 13}" x2="190" y2="${70 + i * 13}" stroke="#666" stroke-width="2"/>`).join('')}
    <g transform="rotate(-18 180 140)"><rect x="150" y="125" width="64" height="26" fill="none" stroke="${c}" stroke-width="4"/><line x1="158" y1="138" x2="206" y2="138" stroke="${c}" stroke-width="4"/></g>`,
  gear: (c) => `<circle cx="160" cy="95" r="30" fill="${c}"/>` + Array.from({ length: 8 }, (_, i) => `<rect x="152" y="50" width="16" height="18" fill="${c}" transform="rotate(${i * 45} 160 95)"/>`).join('') + `<circle cx="160" cy="95" r="11" fill="#000"/>
    <path d="M200 140 l8 -10 l6 12" stroke="#d33" stroke-width="3" fill="none"/>`,
  crowdDead: (c) => [80, 115, 150, 185, 220].map((x, i) => (i === 2 ? person(x, 168, 1.1, c) : `<g opacity=".35">${person(x, 168, 1, '#888')}</g>`)).join('') +
    `<path d="M60 70 Q160 30 260 70" stroke="${c}" stroke-width="2" fill="none" opacity=".5"/>`,
  people: (c) => person(130, 165, 1.4, c) + person(190, 165, 1.4, '#e8e0d4'),
  baby: (c) => `<circle cx="160" cy="80" r="28" fill="#e8d5c4"/><path d="M118 160 Q120 112 160 110 Q200 112 202 160Z" fill="${c}"/><circle cx="150" cy="80" r="3" fill="#222"/><circle cx="170" cy="80" r="3" fill="#222"/>`,
  elder: (c) => person(150, 168, 1.5, c) + `<path d="M186 110 L192 168" stroke="#8a6a4a" stroke-width="5" stroke-linecap="round"/><path d="M186 110 q-8 -10 -2 -16" stroke="#8a6a4a" stroke-width="5" fill="none"/>`,
  hourglass: (c) => `<path d="M125 45 h70 M125 145 h70" stroke="${c}" stroke-width="6"/><path d="M132 48 Q132 85 160 95 Q132 105 132 142 L188 142 Q188 105 160 95 Q188 85 188 48Z" fill="none" stroke="#e8e0d4" stroke-width="3"/>
    <path d="M140 60 L180 60 Q175 82 160 92 Q145 82 140 60Z M160 100 L160 128 M144 140 Q160 120 176 140Z" fill="${c}" stroke="${c}"/>`,
  chains: (c) => Array.from({ length: 6 }, (_, i) => `<ellipse cx="${100 + i * 24}" cy="${70 + i * 10}" rx="14" ry="8" fill="none" stroke="${c}" stroke-width="5" transform="rotate(25 ${100 + i * 24} ${70 + i * 10})"/>`).join('') + person(160, 170, 1.2, '#050304'),
  run: (c) => `<g transform="translate(130 160)"><circle cx="8" cy="-70" r="10" fill="${c}"/><path d="M4 -58 L-4 -30 L14 -8 M-4 -30 L-24 -12 M2 -52 L22 -40 M2 -52 L-16 -46" stroke="${c}" stroke-width="8" stroke-linecap="round" fill="none"/></g>
    ${[0, 1, 2].map((i) => `<line x1="${70 + i * 6}" y1="${100 + i * 18}" x2="${100 + i * 6}" y2="${100 + i * 18}" stroke="${c}" stroke-width="3" opacity=".5"/>`).join('')}` + `<g opacity=".5" transform="translate(70 0)">${devil('#c22')}</g>`,
};

interface ArtSpec {
  motif: keyof typeof M | 'devilConcept';
  hue: number;
}

/** Which picture each key gets. Prefix fallbacks at the bottom. */
const SPECS: Record<string, ArtSpec> = {
  'life.born': { motif: 'baby', hue: 30 },
  'action.study': { motif: 'book', hue: 210 },
  'action.train': { motif: 'dumbbell', hue: 20 },
  'action.train_injury': { motif: 'limb', hue: 0 },
  'action.work': { motif: 'briefcase', hue: 35 },
  'action.rest': { motif: 'moon', hue: 230 },
  'action.therapy': { motif: 'chat', hue: 170 },
  'action.socialize': { motif: 'people', hue: 30 },
  'action.drink_blood': { motif: 'blood', hue: 355 },
  'action.gamble_win': { motif: 'dice', hue: 45 },
  'action.gamble_loss': { motif: 'dice', hue: 0 },
  'career.hired': { motif: 'briefcase', hue: 200 },
  'career.promoted': { motif: 'badge', hue: 45 },
  'career.fired': { motif: 'badgeX', hue: 0 },
  'career.quit': { motif: 'briefcase', hue: 0 },
  'edu.primary': { motif: 'book', hue: 120 },
  'edu.secondary': { motif: 'cap', hue: 45 },
  'edu.higher': { motif: 'cap', hue: 270 },
  'contract.signed': { motif: 'scroll', hue: 355 },
  'contract.tithe': { motif: 'blood', hue: 355 },
  'contract.overload': { motif: 'chains', hue: 280 },
  'hunt.win': { motif: 'devilConcept', hue: 0 },
  'hunt.loss': { motif: 'devilConcept', hue: 0 },
  'ambush.win': { motif: 'devilConcept', hue: 0 },
  'ambush.loss': { motif: 'devilConcept', hue: 0 },
  'ambush.fled': { motif: 'run', hue: 210 },
  'body.lost': { motif: 'limb', hue: 0 },
  'kit.deathward': { motif: 'rise', hue: 280 },
  'travel.arrive': { motif: 'rise', hue: 200 },
  'event.traffic_accident': { motif: 'limb', hue: 20 },
  'event.serious_illness': { motif: 'limb', hue: 120 },
  'event.street_violence': { motif: 'limb', hue: 0 },
  'event.heart_scare': { motif: 'limb', hue: 350 },
  'body.regrown': { motif: 'regrow', hue: 350 },
  'species.starving': { motif: 'blood', hue: 20 },
  'species.fiend_revival': { motif: 'rise', hue: 40 },
  'event.childhood_illness': { motif: 'thermometer', hue: 0 },
  'event.gifted_teacher': { motif: 'book', hue: 45 },
  'event.schoolyard_fight': { motif: 'fist', hue: 20 },
  'event.nightmares': { motif: 'eye', hue: 270 },
  'event.devil_heart': { motif: 'heart', hue: 355 },
  'event.devil_companion': { motif: 'devil', hue: 160 },
  'event.bureau_scout': { motif: 'badge', hue: 210 },
  'event.massacre_survivor': { motif: 'crowdDead', hue: 0 },
  'event.colleague_funeral': { motif: 'candle', hue: 35 },
  'event.public_hero': { motif: 'star', hue: 45 },
  'event.bureau_blacklist': { motif: 'badgeX', hue: 0 },
  'event.blood_cravings': { motif: 'blood', hue: 340 },
  'event.elder_frailty': { motif: 'elder', hue: 30 },
  'event.medical_breakthrough': { motif: 'cross', hue: 150 },
  'event.parent_dies': { motif: 'candle', hue: 40 },
  'event.found_money': { motif: 'coins', hue: 50 },
  'event.tax_audit': { motif: 'document', hue: 0 },
  'event.workplace_injury': { motif: 'gear', hue: 30 },
  'event.lottery_win': { motif: 'ticket', hue: 50 },
  'people.died_old': { motif: 'candle', hue: 40 },
  'life.prison': { motif: 'chains', hue: 210 },
  'life.released': { motif: 'rise', hue: 200 },
  'death.murdered': { motif: 'grave', hue: 0 },
  'death.lifespan': { motif: 'hourglass', hue: 40 },
  'death.sanity': { motif: 'eye', hue: 280 },
  'death.combat': { motif: 'devilConcept', hue: 0 },
  'death.contract': { motif: 'scroll', hue: 280 },
  'death.blood_starved': { motif: 'blood', hue: 20 },
  'death.health': { motif: 'grave', hue: 0 },
  'death.event': { motif: 'grave', hue: 0 },
};

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hasArt(key: string): boolean {
  return key in SPECS || key.startsWith('fail.');
}

/** Pure: SVG markup for a log entry. `ref` picks the devil glyph where relevant. */
export function artFor(key: string, ref = '', seed = 0): string {
  const spec: ArtSpec = SPECS[key] ?? (key.startsWith('death.') ? SPECS['death.health'] : { motif: 'document', hue: 0 });
  const concept = ref.split('|')[0];
  // devils get their own unique design in their lair
  if (DEVIL_STORIES[concept] && (spec.motif === 'devilConcept' || key === 'contract.signed' || key === 'death.combat')) {
    const won = key.endsWith('.win');
    const pose = won ? 'dead' : key === 'contract.signed' ? 'offer' : 'attack';
    const fx = won ? ['slash'] : key === 'contract.signed' ? ['sparks'] : ['claws'];
    return `<svg class="art" viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${backgroundSvg(DEVIL_STORIES[concept].lair)}${devilSvg(concept, pose)}${fxSvg(fx, hashStr(key + ref + seed))}</svg>`;
  }
  const isDevil = spec.motif === 'devilConcept';
  const hue = isDevil ? (CONCEPT_HUE[concept] ?? 0) : spec.hue;
  const accent = `hsl(${hue} 80% 58%)`;
  const r = rng(hashStr(`${key}|${ref}|${seed}`));
  const sparks = Array.from({ length: 24 }, () => {
    const x = (r() * 320).toFixed(0), y = (r() * 180).toFixed(0), s = (r() * 1.8 + 0.4).toFixed(1);
    return `<circle cx="${x}" cy="${y}" r="${s}" fill="${accent}" opacity="${(r() * 0.5 + 0.1).toFixed(2)}"/>`;
  }).join('');
  let body = isDevil ? devil(accent, concept) : M[spec.motif](accent);
  // outcome overlays: a clean slash for a win, claw marks for a loss or a death
  if (isDevil && key.endsWith('.win')) body += `<path d="M70 160 L250 30" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M70 160 L250 30" stroke="${accent}" stroke-width="12" stroke-linecap="round" opacity=".25"/>`;
  if (isDevil && (key.endsWith('.loss') || key === 'death.combat'))
    body += [0, 1, 2].map((i) => `<path d="M${84 + i * 22} 30 Q${110 + i * 22} 95 ${96 + i * 22} 165" stroke="#e0332f" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85"/>`).join('');
  const id = `g${hashStr(key + ref + seed) % 100000}`;
  return `<svg class="art" viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
  <defs>
    <radialGradient id="${id}" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="hsl(${hue} 45% 20%)"/><stop offset="1" stop-color="#070506"/></radialGradient>
  </defs>
  <rect width="320" height="180" fill="url(#${id})"/>
  ${sparks}
  <line x1="0" y1="168" x2="320" y2="168" stroke="${accent}" stroke-opacity=".25"/>
  ${body}
  <rect x="1" y="1" width="318" height="178" fill="none" stroke="${accent}" stroke-opacity=".35" stroke-width="2"/>
</svg>`;
}
