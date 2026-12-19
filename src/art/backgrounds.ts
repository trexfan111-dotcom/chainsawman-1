/** Location backdrops for the 320×180 scene canvas. */
import { artRng } from './util';

const sky = (top: string, bottom: string, id: string) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="320" height="180" fill="url(#${id})"/>`;

function skyline(seed: number, base: number, color: string, windows = true, wcolor = '#f3d27a'): string {
  const r = artRng(seed);
  let out = '';
  let x = -10;
  while (x < 330) {
    const w = r.int(18, 40), h = r.int(30, 90);
    out += `<rect x="${x}" y="${base - h}" width="${w}" height="${h + 40}" fill="${color}"/>`;
    if (windows) for (let wy = base - h + 6; wy < base - 4; wy += 9) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (r.next() < 0.3) out += `<rect x="${wx}" y="${wy}" width="3" height="4" fill="${wcolor}" opacity=".8"/>`;
    x += w + r.int(0, 6);
  }
  return out;
}

const moon = (x: number, y: number, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2ecd6"/><circle cx="${x}" cy="${y}" r="${r * 2.5}" fill="#f2ecd6" opacity=".06"/>`;
const stars = (seed: number, n = 30) => {
  const r = artRng(seed);
  return Array.from({ length: n }, () => `<circle cx="${r.int(0, 320)}" cy="${r.int(0, 90)}" r="${(r.next() * 1.2 + 0.3).toFixed(1)}" fill="#fff" opacity="${(r.next() * 0.6 + 0.2).toFixed(2)}"/>`).join('');
};
const rain = (seed: number) => {
  const r = artRng(seed);
  return Array.from({ length: 70 }, () => { const x = r.int(-20, 330), y = r.int(-10, 180); return `<line x1="${x}" y1="${y}" x2="${x - 5}" y2="${y + 14}" stroke="#9fb6cc" stroke-width="1" opacity=".45"/>`; }).join('');
};

export const BACKGROUNDS: Record<string, () => string> = {
  street_night: () => sky('#0b1026', '#232a4a', 'sn') + stars(3) + moon(270, 30) + skyline(11, 140, '#0f1324') +
    '<rect y="140" width="320" height="40" fill="#15151c"/><path d="M0 160 L320 160" stroke="#e8d36b" stroke-width="2" stroke-dasharray="14 10" opacity=".6"/>' +
    '<path d="M40 140 L40 70 L56 70" stroke="#333" stroke-width="3" fill="none"/><circle cx="56" cy="72" r="4" fill="#ffd98a"/><path d="M56 74 L20 140 L92 140 Z" fill="#ffd98a" opacity=".08"/>',
  street_rain: () => sky('#141a26', '#2c3544', 'sr') + skyline(21, 140, '#11161f', true, '#8fb4d9') +
    '<rect y="140" width="320" height="40" fill="#1a1f29"/><rect y="148" width="320" height="32" fill="#24324a" opacity=".5"/>' + rain(5),
  alley: () => sky('#0e0c10', '#24191c', 'al') +
    '<path d="M0 0 L110 40 L110 160 L0 180 Z" fill="#3a2420"/><path d="M320 0 L210 40 L210 160 L320 180 Z" fill="#33201c"/>' +
    Array.from({ length: 10 }, (_, i) => `<path d="M0 ${18 * i} L110 ${40 + i * 12}" stroke="#2a1814" stroke-width="1"/><path d="M320 ${18 * i} L210 ${40 + i * 12}" stroke="#241410" stroke-width="1"/>`).join('') +
    '<rect x="110" y="40" width="100" height="120" fill="#0b0a0c"/><path d="M0 180 L110 160 L210 160 L320 180 Z" fill="#1c1517"/>' +
    '<rect x="230" y="128" width="30" height="34" fill="#2d3a2f"/><rect x="60" y="134" width="24" height="30" fill="#384030"/><circle cx="160" cy="48" r="3" fill="#ffcf7a"/><path d="M160 50 L130 160 L190 160 Z" fill="#ffcf7a" opacity=".06"/>',
  office: () => sky('#0d1420', '#1a2433', 'of') +
    Array.from({ length: 6 }, (_, i) => `<rect x="${10 + i * 52}" y="20" width="44" height="80" fill="#0a1a2e"/><rect x="${14 + i * 52}" y="${60 - (i % 3) * 12}" width="14" height="${40 + (i % 3) * 12}" fill="#08101c"/><rect x="${32 + i * 52}" y="${50 + (i % 2) * 10}" width="16" height="${50 - (i % 2) * 10}" fill="#08101c"/>`).join('') +
    '<rect y="100" width="320" height="80" fill="#2a2e35"/><rect x="20" y="120" width="80" height="8" fill="#555b66"/><rect x="220" y="120" width="80" height="8" fill="#555b66"/>' +
    '<rect x="40" y="6" width="80" height="4" fill="#dff" opacity=".6"/><rect x="200" y="6" width="80" height="4" fill="#dff" opacity=".3"/>',
  elevator: () => '<rect width="320" height="180" fill="#6f7378"/>' +
    Array.from({ length: 8 }, (_, i) => `<line x1="${i * 40}" y1="0" x2="${i * 40}" y2="180" stroke="#5d6166"/>`).join('') +
    '<rect x="270" y="50" width="26" height="70" rx="3" fill="#3a3d41"/>' + Array.from({ length: 6 }, (_, i) => `<circle cx="283" cy="${60 + i * 10}" r="3" fill="${i === 5 ? '#f33' : '#d9c36b'}"/>`).join('') +
    '<rect y="166" width="320" height="14" fill="#4a4d52"/><rect width="320" height="10" fill="#e8f1f5" opacity=".5"/>',
  subway: () => sky('#101418', '#1d2328', 'sb') +
    Array.from({ length: 12 }, (_, i) => `<rect x="${i * 28}" y="20" width="26" height="12" fill="#d9d4c7" opacity=".85"/>`).join('') +
    '<rect y="34" width="320" height="70" fill="#c8c1b0"/><rect y="70" width="320" height="6" fill="#2f6f4f"/><rect x="120" y="40" width="80" height="16" fill="#1b2a3a"/>' +
    '<text x="160" y="52" text-anchor="middle" font-family="monospace" font-size="9" fill="#fff">MORIKAWA</text>' +
    '<rect y="104" width="320" height="30" fill="#77736a"/><rect y="134" width="320" height="46" fill="#121212"/><path d="M0 150 L320 150 M0 166 L320 166" stroke="#888" stroke-width="2"/>' +
    '<rect y="130" width="320" height="4" fill="#e8c840"/>',
  apartment: () => '<rect width="320" height="180" fill="#2b2530"/><rect x="200" y="20" width="90" height="70" fill="#101a33"/><defs><clipPath id="apwin"><rect x="200" y="20" width="90" height="70"/></clipPath></defs><g clip-path="url(#apwin)">' + skyline(31, 90, '#0a1020') + '</g>' +
    '<rect x="200" y="20" width="90" height="70" fill="none" stroke="#4a3f52" stroke-width="5"/><path d="M245 20 L245 90" stroke="#4a3f52" stroke-width="3"/>' +
    '<rect y="140" width="320" height="40" fill="#3a2f2a"/><rect x="20" y="110" width="90" height="34" fill="#5b4a6e"/><rect x="40" y="40" width="40" height="50" fill="#41384a"/>' +
    '<circle cx="150" cy="40" r="10" fill="#ffd99a" opacity=".85"/><path d="M150 50 L120 140 L180 140 Z" fill="#ffd99a" opacity=".06"/>',
  bedroom: () => '<rect width="320" height="180" fill="#21182a"/><rect x="210" y="16" width="80" height="70" fill="#121a36"/>' + moon(250, 40, 10) +
    '<rect x="210" y="16" width="80" height="70" fill="none" stroke="#3d2f4a" stroke-width="5"/><path d="M200 10 Q216 60 206 100 L196 100 Z M300 10 Q284 60 294 100 L304 100 Z" fill="#6a2c4a" opacity=".8"/>' +
    '<rect y="146" width="320" height="34" fill="#2e2230"/><rect x="20" y="112" width="160" height="40" rx="6" fill="#d9d0e3" opacity=".9"/><rect x="20" y="100" width="40" height="18" rx="6" fill="#f2eef7"/>' +
    '<circle cx="190" cy="120" r="5" fill="#ffc27a"/><circle cx="190" cy="120" r="30" fill="#ffc27a" opacity=".12"/>',
  home: () => '<rect width="320" height="180" fill="#3a2e24"/><rect x="30" y="20" width="80" height="60" fill="#8fb4d9"/><rect x="30" y="20" width="80" height="60" fill="none" stroke="#5a4636" stroke-width="5"/>' +
    '<rect y="130" width="320" height="50" fill="#5a4636"/><rect x="100" y="110" width="140" height="10" fill="#7a5c44"/><rect x="110" y="120" width="8" height="40" fill="#6a4c34"/><rect x="222" y="120" width="8" height="40" fill="#6a4c34"/>' +
    '<circle cx="160" cy="30" r="8" fill="#ffe0a0"/><path d="M160 38 L120 110 L200 110 Z" fill="#ffe0a0" opacity=".08"/><rect x="250" y="40" width="40" height="70" fill="#4a3a2e"/>',
  rooftop: () => sky('#07091a', '#1e1838', 'rt') + stars(8, 50) + moon(60, 30, 12) + skyline(41, 150, '#0b0b18', true, '#e9c46a') +
    '<rect y="150" width="320" height="30" fill="#24222a"/><path d="M0 146 L320 146" stroke="#555" stroke-width="3"/>' + Array.from({ length: 17 }, (_, i) => `<line x1="${i * 20}" y1="132" x2="${i * 20}" y2="150" stroke="#555" stroke-width="2"/>`).join('') +
    '<path d="M0 132 L320 132" stroke="#666" stroke-width="2"/><rect x="250" y="90" width="40" height="44" fill="#3a3530"/><path d="M246 90 L270 72 L294 90 Z" fill="#2f2a26"/>',
  river: () => sky('#0b1424', '#1d2f45', 'rv') + stars(13) + moon(240, 30, 12) +
    '<path d="M0 110 Q160 30 320 110 L320 120 Q160 50 0 120 Z" fill="#26313f"/>' + Array.from({ length: 6 }, (_, i) => `<line x1="${30 + i * 52}" y1="${110 - Math.sin(((30 + i * 52) / 320) * Math.PI) * 70}" x2="${30 + i * 52}" y2="130" stroke="#26313f" stroke-width="5"/>`).join('') +
    '<rect y="124" width="320" height="56" fill="#0d1a26"/>' + Array.from({ length: 10 }, (_, i) => `<path d="M${i * 34} ${140 + (i % 3) * 10} q8 -3 16 0" stroke="#4a6a8a" stroke-width="1" fill="none" opacity=".6"/>`).join('') +
    '<ellipse cx="240" cy="150" rx="10" ry="3" fill="#f2ecd6" opacity=".3"/>',
  hospital: () => '<rect width="320" height="180" fill="#c9d3cf"/><path d="M0 0 L120 50 L200 50 L320 0 Z" fill="#b5c1bc"/>' +
    '<rect x="120" y="50" width="80" height="90" fill="#8fa39b"/><path d="M0 180 L120 140 L200 140 L320 180 Z" fill="#a9b7b1"/>' +
    '<rect x="20" y="40" width="40" height="110" fill="#8fa39b" transform="skewY(15)"/><rect x="260" y="40" width="40" height="110" fill="#8fa39b" transform="skewY(-15) translate(0 80)"/>' +
    '<rect x="146" y="58" width="28" height="12" fill="#1f8f5f"/><text x="160" y="67" text-anchor="middle" font-size="7" fill="#fff" font-family="monospace">EXIT</text>' +
    '<rect x="100" y="10" width="120" height="5" fill="#f4fffb"/><rect width="320" height="180" fill="#0a2a1a" opacity=".35"/>',
  shrine: () => sky('#1a0f22', '#4a2a3a', 'sh') + stars(17, 20) +
    '<path d="M0 120 Q80 90 160 100 Q240 90 320 120 L320 180 L0 180 Z" fill="#1a1520"/>' +
    '<rect x="92" y="40" width="12" height="110" fill="#b3261e"/><rect x="216" y="40" width="12" height="110" fill="#b3261e"/><path d="M70 36 Q160 26 250 36 L250 46 Q160 36 70 46 Z" fill="#b3261e"/><rect x="80" y="56" width="160" height="8" fill="#b3261e"/>' +
    Array.from({ length: 6 }, (_, i) => `<rect x="${130 - i * 6}" y="${150 + i * 5}" width="${60 + i * 12}" height="5" fill="#3a3238"/>`).join('') +
    '<rect x="40" y="120" width="12" height="30" fill="#6b6560"/><rect x="36" y="114" width="20" height="8" fill="#7d7771"/><circle cx="46" cy="128" r="3" fill="#ffb347"/>' +
    '<rect x="268" y="120" width="12" height="30" fill="#6b6560"/><rect x="264" y="114" width="20" height="8" fill="#7d7771"/><circle cx="274" cy="128" r="3" fill="#ffb347"/>',
  school: () => '<rect width="320" height="180" fill="#d8cfb8"/><rect x="40" y="20" width="160" height="70" fill="#2f4a3a"/><rect x="40" y="20" width="160" height="70" fill="none" stroke="#8a6a44" stroke-width="5"/>' +
    '<path d="M60 40 L120 40 M60 52 L150 52 M60 64 L100 64" stroke="#e8e8e0" stroke-width="2" opacity=".7"/><rect x="230" y="20" width="70" height="80" fill="#9fc6e0"/>' +
    '<rect y="130" width="320" height="50" fill="#a8885e"/>' + [30, 110, 190, 270].map((x) => `<rect x="${x - 20}" y="120" width="44" height="6" fill="#7a5a3a"/><rect x="${x - 16}" y="126" width="4" height="30" fill="#555"/><rect x="${x + 16}" y="126" width="4" height="30" fill="#555"/>`).join(''),
  ruins: () => sky('#2a0f0a', '#5a2a1a', 'ru') +
    '<path d="M0 120 L20 60 L40 70 L50 40 L70 50 L80 120 Z M90 120 L100 80 L130 90 L140 50 L160 60 L170 120 Z M200 120 L210 30 L240 40 L250 70 L270 60 L290 120 Z" fill="#1a0e0c"/>' +
    '<rect y="120" width="320" height="60" fill="#2a1d18"/>' + Array.from({ length: 12 }, (_, i) => `<rect x="${(i * 61) % 310}" y="${130 + (i * 17) % 40}" width="${8 + (i % 4) * 6}" height="5" fill="#4a3a30" transform="rotate(${(i * 23) % 40 - 20} 160 150)"/>`).join('') +
    '<circle cx="250" cy="60" r="40" fill="#ff6a2a" opacity=".12"/><path d="M60 0 Q70 40 50 80" stroke="#555" stroke-width="20" opacity=".25" fill="none"/>',
  graveyard: () => sky('#0c0f14', '#232a33', 'gy') + moon(80, 36, 16) + stars(19, 25) +
    '<rect y="140" width="320" height="40" fill="#151a1a"/>' + [40, 90, 210, 260, 300].map((x, i) => `<path d="M${x - 12} ${150 - (i % 2) * 6} L${x - 12} ${120 - (i % 2) * 6} Q${x} ${108 - (i % 2) * 6} ${x + 12} ${120 - (i % 2) * 6} L${x + 12} ${150 - (i % 2) * 6} Z" fill="#4a4d4f"/>`).join('') +
    '<path d="M270 140 Q272 90 260 60 M262 90 L246 78 M266 76 L284 64" stroke="#1a1414" stroke-width="5" fill="none"/>' +
    '<rect y="130" width="320" height="30" fill="#8a96a3" opacity=".12"/>',
  void: () => '<rect width="320" height="180" fill="#020203"/>' + Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 320}" cy="${(i * 53) % 180}" r="0.8" fill="#fff" opacity=".15"/>`).join(''),
  burning: () => sky('#3a0d05', '#8a2a0a', 'bu') + skyline(51, 150, '#1a0804', true, '#ff9a3a') +
    Array.from({ length: 9 }, (_, i) => `<path d="M${i * 38 + 10} 150 Q${i * 38} ${110 - (i % 3) * 14} ${i * 38 + 16} ${86 - (i % 3) * 20} Q${i * 38 + 30} ${110 - (i % 3) * 14} ${i * 38 + 24} 150 Z" fill="#ff7a1a" opacity=".75"/>`).join('') +
    '<rect y="150" width="320" height="30" fill="#1a0a06"/><rect width="320" height="60" fill="#222" opacity=".35"/>',
  bureau: () => '<rect width="320" height="180" fill="#1c2026"/><rect x="0" y="120" width="320" height="60" fill="#2a2e35"/><rect x="120" y="20" width="80" height="60" fill="#14181e"/>' +
    '<path d="M160 30 L178 38 L178 56 Q178 70 160 76 Q142 70 142 56 L142 38 Z" fill="#7a1d1d"/><rect x="30" y="40" width="60" height="70" fill="#262b33"/><rect x="230" y="40" width="60" height="70" fill="#262b33"/>',
  bar: () => '<rect width="320" height="180" fill="#2a1a14"/>' + Array.from({ length: 14 }, (_, i) => `<rect x="${20 + i * 21}" y="${30 + (i % 3) * 4}" width="8" height="${26 - (i % 3) * 4}" rx="2" fill="${['#7a2a2a', '#2a5a3a', '#a0782a', '#3a4a7a'][i % 4]}" opacity=".85"/>`).join('') +
    '<rect y="60" width="320" height="4" fill="#5a3a2a"/><rect y="120" width="320" height="16" fill="#6a4030"/><rect y="136" width="320" height="44" fill="#3a2418"/>' +
    [60, 160, 260].map((x) => `<circle cx="${x}" cy="12" r="6" fill="#ffb86b"/><circle cx="${x}" cy="12" r="30" fill="#ffb86b" opacity=".1"/>`).join(''),
  park: () => sky('#141a2a', '#2a3a3a', 'pk') + stars(23, 20) + skyline(61, 120, '#101418', true, '#c9b86a') +
    '<rect y="120" width="320" height="60" fill="#1e2a1e"/>' + [50, 270].map((x) => `<rect x="${x - 4}" y="80" width="8" height="50" fill="#2a1e14"/><circle cx="${x}" cy="76" r="28" fill="#1a3020"/>`).join('') +
    '<rect x="120" y="132" width="80" height="6" fill="#5a4030"/><rect x="124" y="138" width="4" height="14" fill="#333"/><rect x="192" y="138" width="4" height="14" fill="#333"/>',
  cafe: () => '<rect width="320" height="180" fill="#3b2a22"/><rect x="20" y="16" width="120" height="80" fill="#9cc3d8"/><rect x="20" y="16" width="120" height="80" fill="none" stroke="#5a3d2e" stroke-width="5"/><path d="M80 16 L80 96" stroke="#5a3d2e" stroke-width="3"/>' +
    '<path d="M20 16 Q50 30 80 16 Q110 30 140 16" fill="#b8443a"/><rect x="170" y="30" width="130" height="50" fill="#2a1d18"/>' + Array.from({ length: 5 }, (_, i) => `<text x="${180}" y="${44 + i * 8}" font-size="6" font-family="monospace" fill="#e8dcc4">${['LATTE 500', 'MATCHA 550', 'MOCHA 600', 'TEA 400', 'CAKE 450'][i]}</text>`).join('') +
    '<rect y="130" width="320" height="50" fill="#5a3d2e"/><rect x="60" y="118" width="70" height="8" rx="3" fill="#8a6244"/><rect x="200" y="118" width="70" height="8" rx="3" fill="#8a6244"/><ellipse cx="95" cy="116" rx="7" ry="3" fill="#fff"/><ellipse cx="235" cy="116" rx="7" ry="3" fill="#fff"/>',
  festival: () => sky('#120c26', '#3a1f3a', 'fe') + stars(29, 30) +
    Array.from({ length: 6 }, (_, i) => `<circle cx="${40 + i * 50}" cy="${30 + (i % 2) * 14}" r="${10 + (i % 3) * 4}" fill="none" stroke="${['#ff6b6b', '#ffd93d', '#6bcBff', '#c56bff'][i % 4]}" stroke-width="2" opacity=".7"/>`).join('') +
    '<path d="M0 60 Q160 80 320 60" stroke="#333" stroke-width="1.5" fill="none"/>' + Array.from({ length: 12 }, (_, i) => `<ellipse cx="${14 + i * 27}" cy="${66 + Math.sin(i) * 3}" rx="7" ry="9" fill="#e8442e"/><ellipse cx="${14 + i * 27}" cy="${66 + Math.sin(i) * 3}" rx="12" ry="14" fill="#ff8a4a" opacity=".15"/>`).join('') +
    '<rect y="130" width="320" height="50" fill="#2a1f24"/>' + [30, 140, 250].map((x) => `<rect x="${x}" y="96" width="60" height="40" fill="#6b2a2a"/><path d="M${x - 6} 98 L${x + 30} 84 L${x + 66} 98 Z" fill="#c43c3c"/><rect x="${x + 6}" y="104" width="48" height="10" fill="#f2e4c4"/>`).join(''),
  convenience: () => '<rect width="320" height="180" fill="#dfe6e8"/><rect y="0" width="320" height="10" fill="#f8fcff"/>' +
    [20, 110, 200].map((x) => `<rect x="${x}" y="30" width="80" height="100" fill="#b9c4c8"/>${Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<rect x="${x + 4 + c * 12}" y="${36 + r * 24}" width="9" height="16" fill="${['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6'][(r + c) % 5]}"/>`).join('')).join('')}`).join('') +
    '<rect x="290" y="30" width="26" height="100" fill="#8fd3e8" opacity=".6"/><rect y="140" width="320" height="40" fill="#c9d1d3"/><rect width="320" height="180" fill="#2a5a3a" opacity=".08"/>',
  beach: () => sky('#ff9a6a', '#ffd3a0', 'be') + '<circle cx="230" cy="96" r="26" fill="#ffefb0"/>' +
    '<rect y="100" width="320" height="40" fill="#3a7aa8"/>' + Array.from({ length: 8 }, (_, i) => `<path d="M${i * 44} ${110 + (i % 3) * 8} q10 -4 20 0" stroke="#bfe4ff" stroke-width="1.5" fill="none"/>`).join('') +
    '<path d="M0 140 Q160 126 320 140 L320 180 L0 180 Z" fill="#e8cf96"/>',
  hell: () => sky('#2a0000', '#7a0a0a', 'he') + Array.from({ length: 14 }, (_, i) => `<path d="M${i * 24} 180 L${i * 24 + 10} ${90 - (i % 4) * 16} L${i * 24 + 20} 180 Z" fill="#1a0000"/>`).join('') +
    Array.from({ length: 10 }, (_, i) => `<rect x="${20 + i * 30}" y="${20 + (i % 3) * 12}" width="3" height="${40 + (i % 4) * 20}" fill="#3a0000"/>`).join('') +
    '<circle cx="160" cy="40" r="22" fill="#ff3a1a" opacity=".5"/><rect y="160" width="320" height="20" fill="#120000"/>',
  street_day: () => sky('#7fb6e8', '#d6ecff', 'sd') + skyline(71, 140, '#7a8899', true, '#cfe7ff') +
    '<rect y="140" width="320" height="40" fill="#5b5f66"/><path d="M0 160 L320 160" stroke="#f4f4f4" stroke-width="2" stroke-dasharray="14 10"/>' + Array.from({ length: 6 }, (_, i) => `<rect x="${30 + i * 50}" y="140" width="20" height="6" fill="#fff"/>`).join(''),
  karaoke: () => '<rect width="320" height="180" fill="#1a0f2e"/>' + Array.from({ length: 8 }, (_, i) => `<circle cx="${20 + i * 40}" cy="20" r="6" fill="${['#ff4fd8', '#4fd8ff', '#ffe14f', '#8aff4f'][i % 4]}" opacity=".8"/><path d="M${20 + i * 40} 26 L${10 + i * 40} 180 L${30 + i * 40} 180 Z" fill="${['#ff4fd8', '#4fd8ff', '#ffe14f', '#8aff4f'][i % 4]}" opacity=".06"/>`).join('') +
    '<rect x="100" y="30" width="120" height="70" rx="4" fill="#0a0a14" stroke="#4fd8ff" stroke-width="2"/><text x="160" y="72" text-anchor="middle" font-family="monospace" font-size="10" fill="#ffe14f">♪ ~ ♪ ~ ♪</text><rect y="130" width="320" height="50" fill="#2a1a3e"/><rect x="40" y="118" width="240" height="14" rx="6" fill="#5a2a6e"/>',
  train: () => '<rect width="320" height="180" fill="#c9cfd3"/>' + [20, 120, 220].map((x) => `<rect x="${x}" y="24" width="80" height="54" rx="6" fill="#2a3a5a"/>${Array.from({ length: 4 }, (_, i) => `<rect x="${x + 6 + i * 18}" y="${44 + (i % 2) * 8}" width="10" height="${30 - (i % 2) * 8}" fill="#1a2438"/>`).join('')}`).join('') +
    '<rect y="8" width="320" height="4" fill="#8a9096"/>' + Array.from({ length: 10 }, (_, i) => `<path d="M${16 + i * 32} 12 L${16 + i * 32} 22" stroke="#555" stroke-width="2"/><circle cx="${16 + i * 32}" cy="24" r="3" fill="none" stroke="#555" stroke-width="2"/>`).join('') +
    '<rect y="120" width="320" height="20" fill="#2f6f8f"/><rect y="140" width="320" height="40" fill="#8a8f94"/>',
  onsen: () => sky('#2a2f4a', '#6a6a8a', 'on') + moon(260, 30, 10) + '<path d="M0 90 Q80 70 160 80 Q240 70 320 90 L320 120 L0 120 Z" fill="#2a3a2a"/>' +
    '<ellipse cx="160" cy="150" rx="160" ry="40" fill="#7fb8c8"/>' + Array.from({ length: 10 }, (_, i) => `<path d="M${30 + i * 28} 140 q-6 -16 0 -30 q6 -14 0 -28" stroke="#fff" stroke-width="2" fill="none" opacity=".25"/>`).join('') +
    Array.from({ length: 12 }, (_, i) => `<ellipse cx="${i * 30}" cy="${118 + (i % 2) * 4}" rx="16" ry="9" fill="#5a5a5a"/>`).join(''),
  ramen: () => '<rect width="320" height="180" fill="#1a1012"/><rect x="0" y="20" width="320" height="30" fill="#b3261e"/>' + Array.from({ length: 8 }, (_, i) => `<path d="M${i * 40} 50 L${i * 40 + 20} 80 L${i * 40 + 40} 50" fill="${i % 2 ? '#b3261e' : '#8a1d17'}"/>`).join('') +
    '<text x="160" y="42" text-anchor="middle" font-family="serif" font-size="16" fill="#fff">ラーメン</text><circle cx="40" cy="70" r="10" fill="#ff8a4a"/><circle cx="280" cy="70" r="10" fill="#ff8a4a"/>' +
    '<rect y="120" width="320" height="16" fill="#6a4030"/><rect y="136" width="320" height="44" fill="#3a2418"/><ellipse cx="160" cy="118" rx="24" ry="6" fill="#f2e4c4"/><path d="M150 112 q4 -14 0 -22 M160 112 q4 -14 0 -22 M170 112 q4 -14 0 -22" stroke="#fff" stroke-width="1.5" fill="none" opacity=".4"/>',
  snow: () => sky('#4a5a6e', '#9aaabb', 'sn2') + skyline(83, 140, '#3a4656', true, '#ffd98a') + '<rect y="140" width="320" height="40" fill="#e8eef3"/>' +
    Array.from({ length: 90 }, (_, i) => `<circle cx="${(i * 37) % 320}" cy="${(i * 53) % 180}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity=".8"/>`).join(''),
  tower: () => sky('#1b1f3a', '#e0705a', 'tw') + skyline(91, 150, '#141826', true, '#ffd27a') +
    '<path d="M160 18 L172 120 L184 150 L136 150 L148 120 Z" fill="#c8331f"/><path d="M150 60 L170 60 M146 90 L174 90 M141 120 L179 120" stroke="#f4f0e8" stroke-width="5"/><rect x="152" y="70" width="16" height="8" fill="#f4f0e8"/><circle cx="160" cy="18" r="3" fill="#ff3b3b"/>' +
    '<rect y="150" width="320" height="30" fill="#0e1018"/>',
  harbor: () => sky('#20405e', '#e59a5a', 'hb') + '<rect y="110" width="320" height="70" fill="#163449"/>' +
    [30, 110, 230].map((x, i) => `<path d="M${x} 110 L${x} 40 L${x + 46} 40 M${x} 52 L${x + 30} 40" stroke="#c7562b" stroke-width="4" fill="none"/><path d="M${x + 40} 40 L${x + 40} 70" stroke="#999" stroke-width="1.5"/><rect x="${x + 33}" y="70" width="14" height="9" fill="${['#2f6f8f', '#b3261e', '#d8a03a'][i]}"/>`).join('') +
    Array.from({ length: 12 }, (_, i) => `<rect x="${i * 27}" y="${98 - (i % 3) * 9}" width="24" height="${12 + (i % 3) * 9}" fill="${['#2f6f8f', '#b3261e', '#d8a03a', '#4a7a3a'][i % 4]}"/>`).join('') +
    Array.from({ length: 6 }, (_, i) => `<path d="M${i * 60} ${140 + (i % 2) * 8} q15 -5 30 0" stroke="#fff" stroke-width="1" fill="none" opacity=".2"/>`).join(''),
  castle: () => sky('#3a6a9a', '#b9d4e6', 'cs') + '<path d="M0 140 L320 140 L320 180 L0 180 Z" fill="#3e5a32"/><path d="M90 140 L100 112 L220 112 L230 140 Z" fill="#8a8a82"/>' +
    [[110, 112, 100, 22], [120, 90, 80, 22], [132, 68, 56, 22], [144, 48, 32, 20]].map(([x, y, w, h]) => `<rect x="${x}" y="${y - h + 6}" width="${w}" height="${h - 6}" fill="#f2efe6"/><path d="M${x - 10} ${y - h + 8} L${x + w / 2} ${y - h - 4} L${x + w + 10} ${y - h + 8} Z" fill="#2f4a5a"/>`).join('') +
    '<path d="M146 26 q4 -8 8 0 M166 26 q4 -8 8 0" stroke="#e8c04a" stroke-width="3" fill="none"/>',
  torii: () => '<rect width="320" height="180" fill="#2a1a12"/>' +
    Array.from({ length: 9 }, (_, i) => { const s = 1 - i * 0.1; const w = 220 * s; const h = 150 * s; const x = 160 - w / 2; const y = 180 - h - i * 3; return `<rect x="${x}" y="${y}" width="${w}" height="${10 * s}" fill="#d8361f" opacity="${1 - i * 0.07}"/><rect x="${x + 18 * s}" y="${y}" width="${10 * s}" height="${h}" fill="#c22d18" opacity="${1 - i * 0.07}"/><rect x="${x + w - 28 * s}" y="${y}" width="${10 * s}" height="${h}" fill="#c22d18" opacity="${1 - i * 0.07}"/>`; }).join('') +
    '<rect y="168" width="320" height="12" fill="#3a2a1e"/>',
  prison: () => '<rect width="320" height="180" fill="#2a2c30"/><rect y="140" width="320" height="40" fill="#1e2024"/>' + Array.from({ length: 12 }, (_, i) => `<rect x="${12 + i * 26}" y="0" width="6" height="180" fill="#5a5d63"/>`).join(''),
};

export function backgroundSvg(key: string): string {
  return (BACKGROUNDS[key] ?? BACKGROUNDS.street_night)();
}

export function fxSvg(fx: string[] | undefined, seed: number): string {
  if (!fx?.length) return '';
  const r = artRng(seed);
  return fx
    .map((f) => {
      switch (f) {
        case 'slash':
          return '<path d="M40 170 L280 10" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".95"/><path d="M40 170 L280 10" stroke="#ffd" stroke-width="16" stroke-linecap="round" opacity=".2"/>';
        case 'claws':
          return [0, 1, 2].map((i) => `<path d="M${90 + i * 24} 10 Q${118 + i * 24} 90 ${100 + i * 24} 172" stroke="#e0332f" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85"/>`).join('');
        case 'blood':
          return Array.from({ length: 14 }, () => `<circle cx="${r.int(20, 300)}" cy="${r.int(20, 170)}" r="${r.int(2, 7)}" fill="#8a0d12" opacity=".75"/>`).join('');
        case 'hearts':
          return Array.from({ length: 7 }, () => { const x = r.int(20, 300), y = r.int(10, 120), s = (r.next() * 0.5 + 0.5).toFixed(2); return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 8 C-12 -2 -8 -12 0 -6 C8 -12 12 -2 0 8 Z" fill="#ff6f9a" opacity=".8"/>`; }).join('');
        case 'fade':
          return '<defs><radialGradient id="fadeg" cx="50%" cy="50%" r="65%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient></defs><rect width="320" height="180" fill="url(#fadeg)"/>';
        case 'rain':
          return rain(seed);
        case 'blood_heavy': {
          // stylised: big splashes, drips from the top edge, a pool on the ground
          const splats = Array.from({ length: 5 }, () => { const x = r.int(30, 290), y = r.int(30, 150), rr = r.int(8, 18); return `<circle cx="${x}" cy="${y}" r="${rr}" fill="#7d0a10" opacity=".72"/>` + Array.from({ length: 5 }, () => `<circle cx="${x + r.int(-rr * 2, rr * 2)}" cy="${y + r.int(-rr * 2, rr * 2)}" r="${r.int(2, 5)}" fill="#7d0a10" opacity=".8"/>`).join(''); }).join('');
          const drips = Array.from({ length: 9 }, () => { const x = r.int(0, 320), h = r.int(10, 50); return `<path d="M${x - 4} 0 L${x + 4} 0 L${x + 2} ${h} Q${x} ${h + 6} ${x - 2} ${h} Z" fill="#6a070c" opacity=".85"/>`; }).join('');
          return `${splats}${drips}<ellipse cx="160" cy="174" rx="130" ry="9" fill="#5a0509" opacity=".85"/>`;
        }
        case 'wound':
          return '<path d="M40 40 L120 150 M70 30 L150 140 M100 25 L170 120" stroke="#c4121c" stroke-width="4" stroke-linecap="round" opacity=".8"/><rect width="320" height="180" fill="#8a0000" opacity=".18"/>';
        case 'fire':
          return '<rect width="320" height="180" fill="#ff5a1a" opacity=".15"/>';
        case 'sparks':
          return Array.from({ length: 20 }, () => `<circle cx="${r.int(60, 260)}" cy="${r.int(20, 160)}" r="${r.int(1, 3)}" fill="#ffd86b" opacity=".9"/>`).join('');
        case 'cuffs':
          return '<g transform="translate(270 24)"><circle r="12" fill="none" stroke="#ccc" stroke-width="4"/><circle cx="30" r="12" fill="none" stroke="#ccc" stroke-width="4"/><path d="M12 0 L18 0" stroke="#ccc" stroke-width="4"/></g>';
        default:
          return '';
      }
    })
    .join('');
}
