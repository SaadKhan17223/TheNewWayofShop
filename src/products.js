// NOCTÉ — product catalogue + hand-drawn SVG bottles.
// Every bottle is drawn in a 120 × 200 box and sits on y = 196 (the coaster line).

export const PRODUCTS = [
  {
    id: 'ember-oud', name: 'Ember Oud', kind: 'Eau de parfum', size: '50 ml', price: 148, shape: 'flacon',
    liquid: ['#f2b25c', '#9a4a12'], glass: '#f3c98a', cap: 'gold', h: 1,
    line: 'Smouldering oud wrapped in saffron and a curl of dark honey.',
    notes: { top: 'Saffron, pink pepper', heart: 'Oud, leather', base: 'Honey, labdanum' },
    rating: 4.9, reviews: 212,
  },
  {
    id: 'velvet-fig', name: 'Velvet Fig', kind: 'Eau de parfum', size: '50 ml', price: 132, shape: 'round',
    liquid: ['#b36a9a', '#4a1638'], glass: '#d8a6c6', cap: 'onyx', h: 1,
    line: 'Ripe fig skin, crushed leaves and warm milk at midnight.',
    notes: { top: 'Fig leaf, bergamot', heart: 'Fig pulp, iris', base: 'Sandalwood, milk musk' },
    rating: 4.8, reviews: 168,
  },
  {
    id: 'salt-smoke', name: 'Salt & Smoke', kind: 'Extrait', size: '30 ml', price: 118, shape: 'tall',
    liquid: ['#c9c3bb', '#5d5650'], glass: '#d9d4cf', cap: 'gold', h: 1,
    line: 'A bonfire on a cold shore. Sea salt, birch tar and driftwood.',
    notes: { top: 'Sea salt, juniper', heart: 'Birch smoke, sage', base: 'Driftwood, ambergris' },
    rating: 4.7, reviews: 94,
  },
  {
    id: 'night-jasmine', name: 'Night Jasmine', kind: 'Candle', size: '220 g', price: 64, shape: 'candle',
    liquid: ['#f6ead6', '#d9c4a4'], glass: '#e9b9a0', cap: 'gold', h: 1,
    line: 'Jasmine that only opens after dark, poured into ribbed amber glass.',
    notes: { top: 'Jasmine sambac', heart: 'Tuberose, orange blossom', base: 'Benzoin, soft woods' },
    rating: 4.9, reviews: 301,
  },
  {
    id: 'cedar-hour', name: 'Cedar Hour', kind: 'Room mist', size: '100 ml', price: 48, shape: 'mist',
    liquid: ['#a9b89a', '#3f4f37'], glass: '#b9c7ad', cap: 'brass', h: 1,
    line: 'Two sprays and the room turns into a cedar library.',
    notes: { top: 'Cypress, cardamom', heart: 'Atlas cedar', base: 'Vetiver, old paper' },
    rating: 4.6, reviews: 77,
  },
  {
    id: 'rose-noire', name: 'Rose Noire', kind: 'Eau de parfum', size: '50 ml', price: 156, shape: 'hex',
    liquid: ['#d2405a', '#4c0716'], glass: '#e06d7f', cap: 'onyx', h: 1,
    line: 'A black rose with plum and patchouli. Worn close, worn late.',
    notes: { top: 'Plum, blackcurrant', heart: 'Turkish rose', base: 'Patchouli, oud' },
    rating: 4.9, reviews: 256,
  },
  {
    id: 'milk-musk', name: 'Milk & Musk', kind: 'Hand balm', size: '60 ml', price: 34, shape: 'tin',
    liquid: ['#f4ece2', '#d7c8b6'], glass: '#e8dccd', cap: 'brass', h: 1,
    line: 'A soft balm that smells like clean skin and cashmere.',
    notes: { top: 'Rice steam', heart: 'White musk', base: 'Cashmere wood' },
    rating: 4.8, reviews: 189,
  },
  {
    id: 'incense-nine', name: 'Incense Nine', kind: 'Incense', size: '30 sticks', price: 22, shape: 'box',
    liquid: ['#2e3b33', '#141a16'], glass: '#5a6b5e', cap: 'gold', h: 1,
    line: 'Hand-rolled sticks of frankincense, myrrh and a little clove.',
    notes: { top: 'Clove', heart: 'Frankincense', base: 'Myrrh, cedar' },
    rating: 4.7, reviews: 63,
  },
  {
    id: 'amber-rain', name: 'Amber Rain', kind: 'Eau de parfum', size: '50 ml', price: 140, shape: 'drop',
    liquid: ['#f7c87a', '#b5641c'], glass: '#f9d9a0', cap: 'gold', h: 1,
    line: 'Warm amber after a summer storm. Petrichor, resin and vanilla.',
    notes: { top: 'Petrichor, neroli', heart: 'Amber resin', base: 'Vanilla, tonka' },
    rating: 4.8, reviews: 140,
  },
  {
    id: 'tea-vetiver', name: 'Tea Vetiver', kind: 'Eau de toilette', size: '75 ml', price: 126, shape: 'rect',
    liquid: ['#7b8a5a', '#2c3418'], glass: '#a7b384', cap: 'wood', h: 1,
    line: 'Smoky lapsang, wet vetiver roots and a squeeze of yuzu.',
    notes: { top: 'Yuzu, black tea', heart: 'Lapsang souchong', base: 'Vetiver, oakmoss' },
    rating: 4.7, reviews: 88,
  },
];

export const byId = (id) => PRODUCTS.find((p) => p.id === id);

let uidN = 0;
const capFills = {
  gold: ['#fbe7b0', '#d4a64f', '#7a5220', '#e9c779'],
  brass: ['#efd9a2', '#b88d45', '#5e431b', '#d6b46c'],
  onyx: ['#5b4b52', '#1c1418', '#060405', '#3b2f35'],
  wood: ['#b07a4c', '#6e4325', '#3a2312', '#8f5b33'],
};

function defs(u, p) {
  const c = capFills[p.cap] || capFills.gold;
  return `<defs>
    <linearGradient id="liq${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.liquid[0]}"/><stop offset="1" stop-color="${p.liquid[1]}"/>
    </linearGradient>
    <linearGradient id="gls${u}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${p.glass}" stop-opacity=".55"/>
      <stop offset=".18" stop-color="#fff" stop-opacity=".22"/>
      <stop offset=".5" stop-color="${p.glass}" stop-opacity=".12"/>
      <stop offset=".86" stop-color="${p.glass}" stop-opacity=".3"/>
      <stop offset="1" stop-color="${p.glass}" stop-opacity=".7"/>
    </linearGradient>
    <linearGradient id="shd${u}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".3" stop-color="#000" stop-opacity="0"/>
      <stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/>
    </linearGradient>
    <linearGradient id="hl${u}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="cap${u}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${c[2]}"/><stop offset=".22" stop-color="${c[0]}"/>
      <stop offset=".5" stop-color="${c[1]}"/><stop offset=".78" stop-color="${c[3]}"/><stop offset="1" stop-color="${c[2]}"/>
    </linearGradient>
    <linearGradient id="capv${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/>
    </linearGradient>
    <radialGradient id="flm${u}" cx=".5" cy=".7" r=".6">
      <stop offset="0" stop-color="#fffbe8"/><stop offset=".35" stop-color="#ffd27a"/><stop offset=".8" stop-color="#ff8a2a" stop-opacity=".7"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
}

const label = (u, x, y, w, h, p, dark = false) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${dark ? '#1b1216' : '#f3e9da'}" opacity=".94"/>
  <rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="1" fill="none" stroke="${dark ? '#c9a466' : '#8a6a3c'}" stroke-width=".5" opacity=".8"/>
  <text x="${x + w / 2}" y="${y + h * 0.42}" text-anchor="middle" font-family="Bodoni Moda, Didot, serif" font-size="7.2" letter-spacing="1.6" fill="${dark ? '#e8cf98' : '#2a1520'}">NOCTÉ</text>
  <text x="${x + w / 2}" y="${y + h * 0.72}" text-anchor="middle" font-family="Bodoni Moda, Didot, serif" font-style="italic" font-size="5" fill="${dark ? '#d9c6a4' : '#5b3a45'}">${p.name}</text>`;

const SHAPES = {
  flacon(u, p) {
    return `
      <rect x="44" y="64" width="32" height="14" fill="url(#cap${u})"/>
      <path d="M36 22 h48 l4 12 v26 l-4 6 h-48 l-4 -6 v-26z" fill="url(#cap${u})"/>
      <path d="M36 22 h48 l4 12 v26 l-4 6 h-48 l-4 -6 v-26z" fill="url(#capv${u})"/>
      <path d="M44 26 h32 l2 8 v22 l-2 4 h-32 l-2 -4 v-22z" fill="#fff" opacity=".08"/>
      <rect x="18" y="78" width="84" height="118" rx="7" fill="url(#gls${u})"/>
      <rect x="24" y="96" width="72" height="94" rx="4" fill="url(#liq${u})" opacity=".92"/>
      <rect x="24" y="96" width="72" height="4" fill="#fff" opacity=".25"/>
      <rect x="18" y="78" width="84" height="118" rx="7" fill="url(#shd${u})"/>
      <rect x="18" y="78" width="84" height="118" rx="7" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
      <rect x="25" y="84" width="7" height="104" rx="3" fill="url(#hl${u})" opacity=".8"/>
      ${label(u, 38, 128, 44, 30, p)}`;
  },
  round(u, p) {
    return `
      <rect x="50" y="64" width="20" height="22" fill="url(#cap${u})" opacity=".85"/>
      <circle cx="60" cy="44" r="24" fill="url(#cap${u})"/>
      <circle cx="60" cy="44" r="24" fill="url(#capv${u})"/>
      <ellipse cx="52" cy="34" rx="7" ry="4" fill="#fff" opacity=".35"/>
      <circle cx="60" cy="140" r="56" fill="url(#gls${u})"/>
      <clipPath id="cl${u}"><circle cx="60" cy="140" r="50"/></clipPath>
      <rect x="0" y="108" width="120" height="100" fill="url(#liq${u})" clip-path="url(#cl${u})" opacity=".92"/>
      <ellipse cx="60" cy="108" rx="44" ry="3" fill="#fff" opacity=".25" clip-path="url(#cl${u})"/>
      <circle cx="60" cy="140" r="56" fill="none" stroke="#fff" stroke-opacity=".35"/>
      <path d="M22 118 a44 44 0 0 1 26 -30" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".45"/>
      ${label(u, 40, 136, 40, 28, p)}`;
  },
  tall(u, p) {
    return `
      <rect x="44" y="10" width="32" height="34" rx="3" fill="url(#cap${u})"/>
      <rect x="44" y="10" width="32" height="34" rx="3" fill="url(#capv${u})"/>
      <rect x="40" y="42" width="40" height="5" rx="1" fill="url(#cap${u})"/>
      <rect x="32" y="47" width="56" height="149" rx="5" fill="url(#gls${u})"/>
      <rect x="37" y="70" width="46" height="120" rx="3" fill="url(#liq${u})" opacity=".9"/>
      <rect x="32" y="47" width="56" height="149" rx="5" fill="url(#shd${u})"/>
      <rect x="32" y="47" width="56" height="149" rx="5" fill="none" stroke="#fff" stroke-opacity=".35"/>
      <rect x="38" y="52" width="5" height="138" rx="2.5" fill="url(#hl${u})"/>
      ${label(u, 38, 112, 44, 44, p, true)}`;
  },
  candle(u, p) {
    let ribs = '';
    for (let i = 0; i < 9; i++) ribs += `<rect x="${17 + i * 10}" y="86" width="4" height="108" fill="#fff" opacity=".07"/>`;
    return `
      <g class="flame" style="transform-origin:60px 80px">
        <ellipse cx="60" cy="66" rx="20" ry="26" fill="url(#flm${u})" opacity=".55"/>
        <path d="M60 46 C 66 58 68 66 60 80 C 52 66 54 58 60 46Z" fill="url(#flm${u})"/>
        <path d="M60 60 C 63 66 63 72 60 78 C 57 72 57 66 60 60Z" fill="#fff8e1"/>
      </g>
      <rect x="59" y="78" width="2" height="12" fill="#2a1a10"/>
      <path d="M12 84 h96 l-3 108 a4 4 0 0 1 -4 4 h-82 a4 4 0 0 1 -4 -4z" fill="#c76a3a" opacity=".55"/>
      <path d="M18 92 h84 l-2 98 h-80z" fill="url(#liq${u})"/>
      <ellipse cx="60" cy="92" rx="42" ry="4" fill="#fffaf0" opacity=".8"/>
      <ellipse cx="60" cy="92" rx="18" ry="2" fill="#ffd9a0" opacity=".9"/>
      ${ribs}
      <path d="M12 84 h96 l-3 108 a4 4 0 0 1 -4 4 h-82 a4 4 0 0 1 -4 -4z" fill="url(#shd${u})"/>
      <path d="M12 84 h96 l-3 108 a4 4 0 0 1 -4 4 h-82 a4 4 0 0 1 -4 -4z" fill="none" stroke="#fff" stroke-opacity=".4"/>
      ${label(u, 34, 128, 52, 34, p)}`;
  },
  mist(u, p) {
    return `
      <path d="M50 30 h16 v-6 h14 v8 h-14 v4 h-16z" fill="url(#cap${u})"/>
      <rect x="46" y="36" width="28" height="20" rx="3" fill="url(#cap${u})"/>
      <rect x="46" y="36" width="28" height="20" rx="3" fill="url(#capv${u})"/>
      <rect x="40" y="56" width="40" height="10" rx="2" fill="url(#cap${u})"/>
      <rect x="30" y="66" width="60" height="130" rx="9" fill="url(#gls${u})"/>
      <rect x="35" y="88" width="50" height="102" rx="5" fill="url(#liq${u})" opacity=".9"/>
      <line x1="60" y1="66" x2="60" y2="186" stroke="#fff" stroke-opacity=".25" stroke-width="1.2"/>
      <rect x="30" y="66" width="60" height="130" rx="9" fill="url(#shd${u})"/>
      <rect x="30" y="66" width="60" height="130" rx="9" fill="none" stroke="#fff" stroke-opacity=".35"/>
      <rect x="36" y="72" width="5" height="116" rx="2.5" fill="url(#hl${u})"/>
      ${label(u, 38, 118, 44, 36, p)}`;
  },
  hex(u, p) {
    return `
      <rect x="48" y="58" width="24" height="18" fill="url(#cap${u})"/>
      <path d="M60 8 l22 12 v26 l-22 12 l-22 -12 v-26z" fill="url(#cap${u})"/>
      <path d="M60 8 l22 12 v26 l-22 12 l-22 -12 v-26z" fill="url(#capv${u})"/>
      <path d="M60 8 v50" stroke="#fff" stroke-opacity=".18"/>
      <path d="M60 74 l46 24 v74 l-46 24 l-46 -24 v-74z" fill="url(#gls${u})"/>
      <clipPath id="cl${u}"><path d="M60 82 l40 21 v66 l-40 21 l-40 -21 v-66z"/></clipPath>
      <rect x="0" y="100" width="120" height="100" fill="url(#liq${u})" clip-path="url(#cl${u})" opacity=".93"/>
      <path d="M60 74 v122" stroke="#fff" stroke-opacity=".2"/>
      <path d="M14 98 l46 24 l46 -24" stroke="#fff" stroke-opacity=".18" fill="none"/>
      <path d="M60 74 l46 24 v74 l-46 24 l-46 -24 v-74z" fill="none" stroke="#fff" stroke-opacity=".38"/>
      <path d="M20 104 v62" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".4"/>
      <path d="M78 60 q 14 30 6 60" stroke="#c9a466" stroke-width="1.4" fill="none"/>
      <path d="M80 118 l4 22 l4 -22z" fill="#c9a466"/>
      ${label(u, 40, 138, 40, 26, p, true)}`;
  },
  tin(u, p) {
    return `
      <ellipse cx="60" cy="186" rx="50" ry="10" fill="#000" opacity=".25"/>
      <path d="M10 150 v30 a50 12 0 0 0 100 0 v-30z" fill="url(#cap${u})"/>
      <path d="M10 150 v30 a50 12 0 0 0 100 0 v-30z" fill="url(#capv${u})" opacity=".5"/>
      <path d="M10 150 v10 a50 12 0 0 0 100 0 v-10z" fill="#000" opacity=".18"/>
      <ellipse cx="60" cy="150" rx="50" ry="12" fill="url(#liq${u})"/>
      <ellipse cx="60" cy="150" rx="50" ry="12" fill="none" stroke="#b88d45" stroke-width="2"/>
      <ellipse cx="60" cy="150" rx="30" ry="6.5" fill="none" stroke="#8a6a3c" stroke-width=".6"/>
      <text x="60" y="152.5" text-anchor="middle" font-family="Bodoni Moda, Didot, serif" font-size="7" letter-spacing="1.6" fill="#2a1520">NOCTÉ</text>
      <ellipse cx="42" cy="146" rx="12" ry="2.4" fill="#fff" opacity=".5"/>`;
  },
  box(u, p) {
    let sticks = '';
    for (let i = 0; i < 5; i++) {
      const x = 44 + i * 8;
      sticks += `<rect x="${x}" y="${30 + (i % 2) * 8}" width="2" height="60" fill="#3a2414"/><rect x="${x}" y="${30 + (i % 2) * 8}" width="2" height="4" fill="#d97a3a"/>`;
    }
    return `
      <path d="M60 30 q -6 -12 2 -20 q 6 -6 0 -14" stroke="#e9dccb" stroke-width="1.2" fill="none" opacity=".45" class="smoke"/>
      ${sticks}
      <rect x="26" y="72" width="68" height="124" rx="2" fill="url(#liq${u})"/>
      <rect x="26" y="72" width="68" height="124" rx="2" fill="url(#shd${u})"/>
      <rect x="26" y="72" width="68" height="10" fill="url(#cap${u})"/>
      <rect x="26" y="186" width="68" height="10" fill="url(#cap${u})"/>
      <rect x="33" y="94" width="54" height="80" fill="none" stroke="#c9a466" stroke-width=".7"/>
      <text x="60" y="118" text-anchor="middle" font-family="Bodoni Moda, Didot, serif" font-size="8" letter-spacing="1.8" fill="#e8cf98">NOCTÉ</text>
      <text x="60" y="146" text-anchor="middle" font-family="Bodoni Moda, Didot, serif" font-size="26" fill="#e8cf98">9</text>
      <text x="60" y="164" text-anchor="middle" font-family="Bodoni Moda, Didot, serif" font-style="italic" font-size="5.5" fill="#d9c6a4">incense</text>`;
  },
  drop(u, p) {
    const body = 'M60 70 C 96 112 104 140 104 156 a44 40 0 0 1 -88 0 C 16 140 24 112 60 70Z';
    return `
      <rect x="52" y="54" width="16" height="22" fill="url(#cap${u})"/>
      <path d="M60 6 C 74 24 78 34 78 42 a18 16 0 0 1 -36 0 C 42 34 46 24 60 6Z" fill="url(#cap${u})"/>
      <path d="M60 6 C 74 24 78 34 78 42 a18 16 0 0 1 -36 0 C 42 34 46 24 60 6Z" fill="url(#capv${u})"/>
      <path d="${body}" fill="url(#gls${u})"/>
      <clipPath id="cl${u}"><path d="M60 84 C 90 118 96 142 96 156 a36 32 0 0 1 -72 0 C 24 142 30 118 60 84Z"/></clipPath>
      <rect x="0" y="116" width="120" height="90" fill="url(#liq${u})" clip-path="url(#cl${u})" opacity=".92"/>
      <path d="${body}" fill="none" stroke="#fff" stroke-opacity=".38"/>
      <path d="M30 140 q 4 -22 22 -48" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".4"/>
      ${label(u, 42, 146, 36, 24, p)}`;
  },
  rect(u, p) {
    return `
      <rect x="36" y="18" width="48" height="48" rx="2" fill="url(#cap${u})"/>
      <rect x="36" y="18" width="48" height="48" rx="2" fill="url(#capv${u})"/>
      <path d="M40 26 q 20 6 40 0 M40 40 q 20 -5 40 0 M40 54 q 20 6 40 0" stroke="#000" stroke-opacity=".18" fill="none"/>
      <rect x="44" y="66" width="32" height="10" fill="#d8c9a8" opacity=".7"/>
      <rect x="22" y="76" width="76" height="120" rx="3" fill="url(#gls${u})"/>
      <rect x="28" y="92" width="64" height="98" rx="2" fill="url(#liq${u})" opacity=".9"/>
      <rect x="22" y="76" width="76" height="120" rx="3" fill="url(#shd${u})"/>
      <rect x="22" y="76" width="76" height="120" rx="3" fill="none" stroke="#fff" stroke-opacity=".35"/>
      <rect x="28" y="82" width="6" height="108" rx="3" fill="url(#hl${u})"/>
      ${label(u, 40, 120, 40, 46, p)}`;
  },
};

export function bottleSVG(p, cls = '') {
  const u = `${p.id}-${uidN++}`;
  return `<svg class="bottle ${cls}" viewBox="0 0 120 200" aria-hidden="true" focusable="false">${defs(u, p)}${SHAPES[p.shape](u, p)}</svg>`;
}
