/**
 * Original anime-style bust portraits, generated from a seed. The drawing lives on a
 * 200×240 canvas: head centred at (100, 100), shoulders at the bottom edge.
 */
import type { Gender, MentalTrait, Mood, PhysicalTrait } from '../core/types';
import { artRng, mirrorX, shade } from './util';

export type Outfit = 'suit' | 'uniform' | 'hoodie' | 'casual' | 'kimono';

export interface PortraitOpts {
  look: number;
  gender: Gender;
  mood?: Mood;
  outfit?: Outfit;
  age?: number;
  /** Optional species tint: hybrids get a scar and red eyes, fiends get horns. */
  species?: 'human' | 'hybrid' | 'fiend';
  /** 0 healthy, 1 hurt (bandages), 2 badly hurt (blood, bruises), 3 dying. */
  injury?: 0 | 1 | 2 | 3;
  physical?: PhysicalTrait[];
  mental?: MentalTrait[];
}

/** Accessories and marks drawn on top of the face, from physical traits. */
function physicalSvg(ph: PhysicalTrait[], skin: string, hair: string): string {
  let out = '';
  if (ph.includes('freckled')) out += [[70, 118], [76, 122], [82, 117], [118, 117], [124, 122], [130, 118], [74, 112], [126, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="${shade(skin, -0.35)}"/>`).join('');
  if (ph.includes('scarred')) out += '<path d="M66 92 L86 124" stroke="#9b4d4d" stroke-width="2.5" stroke-linecap="round"/><path d="M70 98 L74 96 M74 104 L78 102 M78 110 L82 108" stroke="#9b4d4d" stroke-width="1.5"/>';
  if (ph.includes('glasses')) out += '<rect x="66" y="96" width="28" height="20" rx="6" fill="#bfe3ff" fill-opacity=".12" stroke="#1d1d24" stroke-width="2.5"/><rect x="106" y="96" width="28" height="20" rx="6" fill="#bfe3ff" fill-opacity=".12" stroke="#1d1d24" stroke-width="2.5"/><path d="M94 104 Q100 100 106 104 M66 102 L58 100 M134 102 L142 100" stroke="#1d1d24" stroke-width="2.5" fill="none"/>';
  if (ph.includes('eyepatch')) out += '<path d="M56 86 L144 78" stroke="#111" stroke-width="3"/><path d="M108 94 Q122 90 134 96 L132 116 Q120 122 110 114 Z" fill="#111"/>';
  if (ph.includes('pierced')) out += '<circle cx="54" cy="116" r="2.5" fill="#d9d9e0"/><circle cx="146" cy="116" r="2.5" fill="#d9d9e0"/><circle cx="54" cy="108" r="2" fill="#d9d9e0"/><path d="M122 86 a3 3 0 1 0 4 4" stroke="#d9d9e0" stroke-width="1.8" fill="none"/>';
  if (ph.includes('tattooed')) out += `<path d="M88 160 Q80 168 86 176 M112 160 Q120 168 114 176 M92 166 L108 166" stroke="${shade(hair, -0.1)}" stroke-width="2" fill="none" opacity=".75"/>`;
  return out;
}

/** Shoulder width and neck from build. */
function buildBody(ph: PhysicalTrait[]): { body: string; neck: [number, number] } {
  if (ph.includes('stocky')) return { body: 'M8 240 Q14 176 100 168 Q186 176 192 240 Z', neck: [84, 32] };
  if (ph.includes('athletic')) return { body: 'M12 240 Q20 172 100 168 Q180 172 188 240 Z', neck: [86, 28] };
  if (ph.includes('frail')) return { body: 'M38 240 Q40 186 100 172 Q160 186 162 240 Z', neck: [91, 18] };
  return { body: 'M22 240 Q26 182 100 170 Q174 182 178 240 Z', neck: [88, 24] };
}

function injurySvg(level: number, skin: string): string {
  if (!level) return '';
  const bruise = shade(skin, -0.35);
  let out = '<path d="M70 70 L106 64 L108 74 L72 80 Z" fill="#f1ece2" opacity=".95"/><path d="M78 70 L80 78 M90 68 L92 76 M100 66 L102 74" stroke="#d8cfc0" stroke-width="1"/>';
  if (level >= 2) {
    out += `<ellipse cx="126" cy="118" rx="9" ry="6" fill="${bruise}" opacity=".45"/>`;
    out += '<path d="M118 76 Q120 92 116 104 Q121 96 122 76 Z" fill="#a3121b"/><path d="M106 136 Q108 146 105 154" stroke="#a3121b" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    out += '<path d="M60 150 L88 176 L92 172 L66 146 Z" fill="#f1ece2" opacity=".9"/>';
  }
  if (level >= 3) {
    out += '<path d="M64 100 Q70 120 66 140 Q74 124 72 100 Z" fill="#a3121b"/><circle cx="84" cy="182" r="10" fill="#8a0d12" opacity=".8"/><circle cx="130" cy="190" r="14" fill="#8a0d12" opacity=".75"/>';
  }
  return out;
}

const SKINS = ['#f7dcc8', '#f2cdb0', '#eec29e', '#e0ae88', '#c99470', '#a87553'];
const HAIRS = ['#16151b', '#16151b', '#241c18', '#2e2119', '#4a3020', '#6b4526', '#1d2747', '#e9e3d6', '#8a1d2a', '#c46d97', '#5d4689', '#d8aa4c', '#3f5f4f'];
const EYES = ['#6e4326', '#8a5a2b', '#3a6ea5', '#2f8f6f', '#b8322f', '#c9a227', '#6b4ba0', '#2a2a33', '#4a8fb8'];
const F_STYLES = ['long', 'bob', 'ponytail', 'twintails', 'short_f', 'long'] as const;
const M_STYLES = ['short', 'spiky', 'messy', 'undercut', 'long_tied', 'short'] as const;
type Style = (typeof F_STYLES)[number] | (typeof M_STYLES)[number];

export interface Traits {
  skin: string;
  hair: string;
  eye: string;
  style: Style;
  clothes: string;
  accent: string;
  mole: boolean;
  outfitSeed: Outfit;
  face: FaceShape;
  eyeShape: 'round' | 'narrow' | 'droopy' | 'sharp';
  nose: 'small' | 'button' | 'straight' | 'hooked';
  lips: string | null;
  browWeight: number;
}

type FaceShape = 'oval' | 'round' | 'heart' | 'long' | 'square' | 'angular';
const F_FACES: FaceShape[] = ['oval', 'round', 'heart', 'long', 'oval'];
const M_FACES: FaceShape[] = ['square', 'angular', 'oval', 'long', 'round'];

/** Face outline per shape (all centred on x=100, chin near y=158). */
const FACE_PATH: Record<FaceShape, string> = {
  oval: 'M58 92 Q58 50 100 48 Q142 50 142 92 Q142 128 120 147 Q106 158 100 158 Q94 158 80 147 Q58 128 58 92 Z',
  round: 'M53 96 Q53 50 100 48 Q147 50 147 96 Q147 138 124 151 Q110 157 100 157 Q90 157 76 151 Q53 138 53 96 Z',
  heart: 'M54 88 Q54 46 100 45 Q146 46 146 88 Q145 112 128 132 Q112 152 100 162 Q88 152 72 132 Q55 112 54 88 Z',
  long: 'M64 90 Q64 44 100 42 Q136 44 136 90 Q137 140 122 158 Q110 169 100 169 Q90 169 78 158 Q63 140 64 90 Z',
  square: 'M56 90 Q56 48 100 46 Q144 48 144 90 L144 130 Q143 146 128 153 Q112 159 100 159 Q88 159 72 153 Q57 146 56 130 Z',
  angular: 'M59 90 Q59 48 100 46 Q141 48 141 90 L140 116 L122 150 L100 163 L78 150 L60 116 Z',
};

export function portraitTraits(look: number, gender: Gender, age = 25): Traits {
  const r = artRng(look);
  let hair = r.pick(HAIRS);
  if (age >= 55) hair = shade(hair, 0.55); // greying
  return {
    skin: r.pick(SKINS),
    hair,
    eye: r.pick(EYES),
    style: gender === 'f' ? r.pick(F_STYLES) : r.pick(M_STYLES),
    clothes: r.pick(['#2b2d42', '#3d5a80', '#8d2b2b', '#2f4f4f', '#5c4b8a', '#c9b79c', '#1f1f24', '#6b705c']),
    accent: r.pick(['#c0392b', '#2e86de', '#16a085', '#d4a017', '#8e44ad']),
    mole: r.next() < 0.25,
    outfitSeed: r.pick(['casual', 'hoodie', 'casual'] as const),
    face: gender === 'f' ? r.pick(F_FACES) : r.pick(M_FACES),
    eyeShape: r.pick(['round', 'narrow', 'droopy', 'sharp'] as const),
    nose: gender === 'f' ? r.pick(['small', 'button', 'small'] as const) : r.pick(['straight', 'small', 'hooked'] as const),
    lips: gender === 'f' && r.next() < 0.6 ? r.pick(['#c2456b', '#b8323f', '#d87a8a', '#9c3d52']) : null,
    browWeight: gender === 'm' ? 3.6 + r.next() * 1.2 : 2.4 + r.next() * 0.8,
  };
}

// ---------- hair ----------

function backHair(style: Style, c: string): string {
  switch (style) {
    case 'long':
      return `<path d="M52 90 Q38 170 48 236 L152 236 Q162 170 148 90 Z" fill="${c}"/>`;
    case 'bob':
      return `<path d="M50 92 Q40 140 54 162 Q100 172 146 162 Q160 140 150 92 Z" fill="${c}"/>`;
    case 'ponytail':
      return `<path d="M138 62 Q196 70 186 160 Q178 196 160 214 Q170 160 150 110 Z" fill="${c}"/><circle cx="146" cy="70" r="7" fill="${shade(c, -0.3)}"/>`;
    case 'twintails':
      return `<path d="M58 70 Q14 100 22 190 Q30 160 54 110 Z" fill="${c}"/><path d="M142 70 Q186 100 178 190 Q170 160 146 110 Z" fill="${c}"/>
        <circle cx="58" cy="72" r="6" fill="#e74c6f"/><circle cx="142" cy="72" r="6" fill="#e74c6f"/>`;
    case 'long_tied':
      return `<path d="M96 150 Q86 200 100 236 Q114 200 104 150 Z" fill="${c}"/>`;
    default:
      return '';
  }
}

function frontHair(style: Style, c: string): string {
  const hi = shade(c, 0.35);
  const cap = 'M54 98 Q48 40 100 34 Q152 40 146 98';
  let p: string;
  switch (style) {
    case 'long':
    case 'bob':
      p = `${cap} L146 84 Q132 74 118 88 L112 72 Q104 86 96 88 L92 72 Q84 86 70 82 L54 92 Z
        M54 88 Q46 130 54 168 L64 168 Q58 128 64 96 Z ${mirrorX('M54 88 Q46 130 54 168 L64 168 Q58 128 64 96 Z')}`;
      break;
    case 'ponytail':
    case 'short_f':
      p = `${cap} L144 90 Q134 66 110 70 Q96 58 82 76 Q70 64 56 96 Z M54 92 Q50 120 56 140 L62 138 Q58 116 62 98 Z`;
      break;
    case 'twintails':
      p = `${cap} L146 86 L134 92 L128 78 L116 90 L106 74 L96 90 L86 74 L76 90 L68 78 L54 90 Z`;
      break;
    case 'spiky':
      p = 'M50 98 L42 62 L60 68 L56 34 L78 50 L86 20 L102 44 L118 18 L126 46 L146 32 L142 64 L158 62 L150 98 L140 82 L128 94 L118 76 L102 92 L88 74 L76 94 L64 80 Z';
      break;
    case 'messy':
      p = `${cap} L148 90 L140 78 L132 92 L124 72 L112 88 L104 70 L94 90 L84 72 L74 92 L66 76 L56 96 Z`;
      break;
    case 'undercut':
      p = 'M58 80 Q60 34 104 30 Q148 34 144 74 Q150 58 160 70 Q134 52 108 64 Q90 60 76 74 Q66 70 58 80 Z';
      break;
    case 'long_tied':
    case 'short':
    default:
      p = `${cap} L146 86 Q130 66 104 76 Q88 58 68 80 L56 96 Z`;
  }
  return `<path d="${p}" fill="${c}"/><path d="M78 48 Q96 40 112 44 Q96 48 84 58 Z" fill="${hi}" opacity=".55"/>`;
}

// ---------- face ----------

function eyes(t: Traits, gender: Gender, mood: Mood, species: PortraitOpts['species'], cold = false): string {
  const iris = species === 'hybrid' || species === 'fiend' ? '#d6262b' : t.eye;
  if (mood === 'dead') {
    return [80, 120].map((x) => `<path d="M${x - 7} 98 L${x + 7} 110 M${x + 7} 98 L${x - 7} 110" stroke="#222" stroke-width="3" stroke-linecap="round"/>`).join('');
  }
  const base = gender === 'f' ? 11 : 9;
  const ry = t.eyeShape === 'round' ? base + 1.5 : t.eyeShape === 'narrow' ? base - 3 : t.eyeShape === 'sharp' ? base - 1.5 : base;
  const squint = mood === 'happy' || mood === 'love' ? 0.55 : mood === 'smirk' ? 0.8 : 1;
  return [80, 120]
    .map((x, i) => {
      const dir = i === 0 ? -1 : 1;
      if (squint < 0.6) {
        // closed happy eyes
        return `<path d="M${x - 10} 106 Q${x} 96 ${x + 10} 106" stroke="#1b1b20" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      }
      const sry = ry * squint;
      // shy people look away and down; cold people look through you from under heavy lids
      const dx = mood === 'shy' ? -4 : 0;
      const dy = mood === 'shy' ? 2 : 0;
      const lid = cold && (mood === 'neutral' || mood === 'smirk') ? `<path d="M${x - 12} ${105 - sry} L${x + 12} ${105 - sry} L${x + 12} ${102} Q${x} ${99} ${x - 12} ${102} Z" fill="${t.skin}"/><path d="M${x - 12} ${102} Q${x} ${99} ${x + 12} ${102}" stroke="#1b1b20" stroke-width="3" fill="none"/>` : '';
      const lash = gender === 'f' ? `<path d="M${x - 12 * -dir} ${102 - sry} l${-5 * dir} -4" stroke="#1b1b20" stroke-width="2.5" stroke-linecap="round"/>` : '';
      return `<g>
        <ellipse cx="${x}" cy="105" rx="11" ry="${sry}" fill="#fff"/>
        <ellipse cx="${x + dx}" cy="${106 + dy}" rx="7" ry="${Math.min(sry, 8.5)}" fill="${iris}"/>
        <ellipse cx="${x + dx}" cy="${108 + dy}" rx="7" ry="${Math.min(sry, 8.5) * 0.5}" fill="${shade(iris, -0.35)}" opacity=".6"/>
        <ellipse cx="${x + dx}" cy="${106 + dy}" rx="3.2" ry="${Math.min(sry, 8.5) * 0.6}" fill="#111"/>
        <circle cx="${x + 3 + dx}" cy="${102 + dy}" r="2.4" fill="#fff"/><circle cx="${x - 3 + dx}" cy="${110 + dy}" r="1.2" fill="#fff" opacity=".8"/>
        <path d="M${x - 12} ${105 - sry * 0.6 + (t.eyeShape === 'droopy' ? dir * -2 : 0)} Q${x} ${103 - sry * 1.45} ${x + 12} ${105 - sry * 0.6 + (t.eyeShape === 'droopy' ? dir * 2 : t.eyeShape === 'sharp' ? dir * -3 : 0)}" stroke="#1b1b20" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        ${t.eyeShape === 'sharp' ? `<path d="M${x + 12 * dir} ${104 - sry * 0.6} l${4 * dir} -3" stroke="#1b1b20" stroke-width="2.4" stroke-linecap="round"/>` : ''}
        ${lash}${lid}
      </g>`;
    })
    .join('');
}

function brows(mood: Mood, hair: string, w = 3): string {
  const c = shade(hair, -0.2);
  const shapes: Record<string, [string, string]> = {
    angry: ['M68 88 L92 94', 'M132 88 L108 94'],
    sad: ['M70 92 L92 86', 'M130 92 L108 86'],
    shy: ['M70 91 Q80 86 92 88', 'M130 91 Q120 86 108 88'],
    scared: ['M70 88 Q80 82 92 88', 'M130 88 Q120 82 108 88'],
    smirk: ['M70 90 L92 89', 'M130 86 L108 90'],
  };
  const [l, r] = shapes[mood] ?? ['M70 90 Q80 86 92 89', 'M130 90 Q120 86 108 89'];
  return `<path d="${l}" stroke="${c}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" fill="none"/><path d="${r}" stroke="${c}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" fill="none"/>`;
}

function mouth(mood: Mood): string {
  switch (mood) {
    case 'happy':
    case 'love':
      return '<path d="M90 130 Q100 140 110 130 Q100 134 90 130 Z" fill="#7a2a2a" stroke="#5a1d1d" stroke-width="1.5"/>';
    case 'angry':
      return '<path d="M89 136 Q100 128 111 136" stroke="#5a1d1d" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M93 134 L107 134" stroke="#fff" stroke-width="2"/>';
    case 'sad':
      return '<path d="M92 136 Q100 131 108 136" stroke="#5a1d1d" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    case 'scared':
      return '<ellipse cx="100" cy="134" rx="5" ry="6" fill="#5a1d1d"/>';
    case 'smirk':
      return '<path d="M92 133 Q102 136 110 128" stroke="#5a1d1d" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    case 'dead':
      return '<path d="M92 134 L108 134" stroke="#444" stroke-width="2"/>';
    case 'shy':
      return '<path d="M94 134 Q97 132 100 134 Q103 136 106 134" stroke="#5a1d1d" stroke-width="2" fill="none" stroke-linecap="round"/>';
    default:
      return '<path d="M94 133 Q100 135 106 133" stroke="#5a1d1d" stroke-width="2" fill="none" stroke-linecap="round"/>';
  }
}

function noseSvg(n: Traits['nose'], skin: string): string {
  const c = shade(skin, -0.3);
  switch (n) {
    case 'button': return `<ellipse cx="100" cy="120" rx="2.5" ry="1.6" fill="${c}"/>`;
    case 'straight': return `<path d="M100 106 L100 120 L96 122" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    case 'hooked': return `<path d="M99 106 Q104 114 100 121 L95 122" stroke="${c}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    default: return `<path d="M100 112 L97 121 L101 122" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  }
}

// ---------- clothes ----------

function outfitSvg(o: Outfit, t: Traits, gender: Gender, body = 'M22 240 Q26 182 100 170 Q174 182 178 240 Z'): string {
  switch (o) {
    case 'suit':
      return `<path d="${body}" fill="#17171c"/><path d="M84 172 L100 214 L116 172 Z" fill="#f4f4f4"/>
        <path d="M96 180 L100 176 L104 180 L102 222 L100 228 L98 222 Z" fill="${gender === 'f' ? '#7b1d1d' : '#111'}"/>
        <path d="M84 172 L74 200 L92 196 Z M116 172 L126 200 L108 196 Z" fill="#26262e"/>`;
    case 'uniform':
      return `<path d="${body}" fill="#1f2b4d"/><path d="M80 172 L100 206 L120 172 L112 170 L100 192 L88 170 Z" fill="#f2f2f2"/>
        ${gender === 'f' ? `<path d="M90 194 L100 186 L110 194 L104 204 L100 196 L96 204 Z" fill="${t.accent}"/>` : `<path d="M97 190 L103 190 L106 224 L100 230 L94 224 Z" fill="${t.accent}"/>`}`;
    case 'hoodie':
      return `<path d="${body}" fill="${t.clothes}"/><path d="M60 182 Q100 214 140 182 Q132 170 100 176 Q68 170 60 182 Z" fill="${shade(t.clothes, -0.25)}"/>
        <path d="M92 196 L90 226 M108 196 L110 226" stroke="#ddd" stroke-width="2"/>`;
    case 'kimono':
      return `<path d="${body}" fill="${t.clothes}"/><path d="M76 172 L100 230 L124 172 L114 170 L100 204 L86 170 Z" fill="#f1e7d0"/><rect x="40" y="222" width="120" height="14" fill="${t.accent}"/>`;
    default:
      return `<path d="${body}" fill="${t.clothes}"/><path d="M84 172 Q100 188 116 172" stroke="${shade(t.clothes, -0.3)}" stroke-width="4" fill="none"/>`;
  }
}

/** SVG markup (no <svg> wrapper) for a portrait on the 200×240 canvas. */
export function portrait(o: PortraitOpts): string {
  const t = portraitTraits(o.look, o.gender, o.age);
  const mood = o.mood ?? 'neutral';
  const outfit = o.outfit ?? t.outfitSeed;
  const skin = mood === 'dead' ? shade(t.skin, -0.25) : t.skin;
  const skinShade = shade(skin, -0.12);
  const ph = o.physical ?? [];
  const build = buildBody(ph);
  const blush = mood === 'shy' ? '<ellipse cx="74" cy="122" rx="11" ry="5" fill="#ff6f86" opacity=".6"/><ellipse cx="126" cy="122" rx="11" ry="5" fill="#ff6f86" opacity=".6"/><path d="M68 124 l4 -3 M74 125 l4 -3 M122 125 l4 -3 M128 124 l4 -3" stroke="#e0566f" stroke-width="1"/>' : mood === 'love' || mood === 'happy' ? `<ellipse cx="74" cy="122" rx="9" ry="4" fill="#ff6f86" opacity="${mood === 'love' ? 0.55 : 0.3}"/><ellipse cx="126" cy="122" rx="9" ry="4" fill="#ff6f86" opacity="${mood === 'love' ? 0.55 : 0.3}"/>` : '';
  const tear = mood === 'sad' ? '<path d="M128 112 Q126 122 129 126 Q133 122 128 112 Z" fill="#7fc8ff"/>' : '';
  const sweat = mood === 'scared' ? '<path d="M142 80 Q138 92 142 96 Q147 92 142 80 Z" fill="#9fd9ff"/>' : '';
  const scar = o.species === 'hybrid' ? '<path d="M116 86 L128 120" stroke="#b33" stroke-width="2.5" opacity=".8"/>' : '';
  const horns = o.species === 'fiend' ? '<path d="M66 54 Q56 24 70 14 Q68 34 78 50 Z M134 54 Q144 24 130 14 Q132 34 122 50 Z" fill="#c0392b"/>' : '';
  const mole = t.mole ? '<circle cx="118" cy="128" r="1.6" fill="#3a2a22"/>' : '';
  return `
    ${backHair(t.style, t.hair)}
    <rect x="${build.neck[0]}" y="140" width="${build.neck[1]}" height="40" fill="${skinShade}"/>
    ${outfitSvg(outfit, t, o.gender, build.body)}
    <ellipse cx="57" cy="108" rx="6" ry="10" fill="${skin}"/><ellipse cx="143" cy="108" rx="6" ry="10" fill="${skin}"/>
    <path d="${FACE_PATH[t.face]}" fill="${skin}"/>
    <path d="M60 100 Q62 130 80 147 Q90 154 100 156 Q84 140 78 118 Z" fill="${skinShade}" opacity=".35"/>
    ${blush}${eyes(t, o.gender, mood, o.species, o.mental?.includes('cold'))}${brows(mood, t.hair, t.browWeight)}
    ${noseSvg(t.nose, skin)}
    ${mouth(mood)}${t.lips && (mood === 'neutral' || mood === 'smirk' || mood === 'shy' || mood === 'sad') ? `<path d="M93 133 Q100 137 107 133 Q100 135 93 133 Z" fill="${t.lips}" opacity=".85"/>` : ''}${mole}${tear}${sweat}${scar}
    ${frontHair(t.style, t.hair)}${horns}${physicalSvg(ph, skin, t.hair)}${injurySvg(o.injury ?? 0, skin)}`;
}

/** Standalone <svg> for UI thumbnails. */
export function portraitSvg(o: PortraitOpts, cls = 'portrait'): string {
  return `<svg class="${cls}" viewBox="20 20 160 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${portrait(o)}</svg>`;
}
