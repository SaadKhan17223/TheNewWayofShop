/* AURÉLE — concept store. Vanilla JS, no build step. */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = n => '€' + n.toFixed(2);
const safe = (fn, d) => { try { return fn(); } catch { return d; } };

/* ---------- PRODUCT ART (original inline SVG) ---------- */
let uid = 0;
function art(type) {
  const k = 'g' + (++uid);
  const grad = (id, a, b, c) => `<linearGradient id="${k}${id}" x1="0" x2="1"><stop offset="0" stop-color="${a}"/><stop offset=".35" stop-color="${b}"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${a}"/></linearGradient>`;
  const gloss = (x, y, h) => `<rect x="${x}" y="${y}" width="5" height="${h}" rx="2.5" fill="#fff" opacity=".42"/>`;
  const label = (x, y, w, h, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fbf3e6"/><text x="${x + w / 2}" y="${y + h / 2 + 2}" text-anchor="middle" font-family="Georgia,serif" font-size="6" letter-spacing="1.4" fill="#5a3a2a">${t}</text>`;
  const shadow = '<ellipse cx="60" cy="214" rx="38" ry="4.5" fill="#000" opacity=".22"/>';
  const wrap = (inner, defs = '') => `<svg class="art" viewBox="0 0 120 220" xmlns="http://www.w3.org/2000/svg" role="img"><defs>${defs}</defs>${shadow}${inner}</svg>`;
  switch (type) {
    case 'serum': return wrap(`
      <rect x="30" y="78" width="60" height="134" rx="15" fill="url(#${k}a)"/>
      <rect x="36" y="130" width="48" height="76" rx="9" fill="#f7c97d" opacity=".35"/>
      <rect x="42" y="58" width="36" height="24" rx="3" fill="url(#${k}b)"/>
      <path d="M46 60V40q0-24 14-24t14 24v20z" fill="url(#${k}c)"/>
      ${label(38, 118, 44, 56, 'AURÉLE')}
      <rect x="44" y="146" width="32" height="2" fill="#c98a52"/><rect x="48" y="154" width="24" height="2" fill="#c98a52" opacity=".6"/>
      ${gloss(36, 88, 100)}`,
      grad('a', '#8a4a1c', '#d98f3e', '#f6c27a') + grad('b', '#9c6a2c', '#f6d391', '#b98337') + grad('c', '#1a0f0c', '#4a2f27', '#241512'));
    case 'jar': return wrap(`
      <rect x="14" y="140" width="92" height="72" rx="17" fill="url(#${k}a)"/>
      <rect x="12" y="106" width="96" height="40" rx="11" fill="url(#${k}b)"/>
      <rect x="12" y="112" width="96" height="3" fill="#fff" opacity=".35"/>
      ${label(32, 160, 56, 30, 'CLOUD CRÈME')}
      ${gloss(22, 150, 50)}`,
      grad('a', '#e5d4cc', '#fffaf5', '#f1e2da') + grad('b', '#b45870', '#e79ab0', '#c96b86'));
    case 'tube': return wrap(`
      <path d="M28 40H92V150Q92 172 78 182V190H42V182Q28 172 28 150Z" fill="url(#${k}a)"/>
      <rect x="28" y="30" width="64" height="12" rx="2" fill="#a9b99c"/>
      <path d="M32 32v8M38 32v8M44 32v8M50 32v8M56 32v8M62 32v8M68 32v8M74 32v8M80 32v8M86 32v8" stroke="#7d8d72" stroke-width="1"/>
      <rect x="39" y="190" width="42" height="22" rx="5" fill="url(#${k}b)"/>
      <text x="60" y="95" text-anchor="middle" font-family="Georgia,serif" font-size="10" letter-spacing="3" fill="#4c5b45">AURÉLE</text>
      <text x="60" y="112" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="9" fill="#4c5b45">soft melt balm</text>
      ${gloss(35, 52, 96)}`,
      grad('a', '#98aa8b', '#d3dfc7', '#b4c4a6') + grad('b', '#8b6a34', '#f1d08e', '#a07a3a'));
    case 'lipstick': return wrap(`
      <rect x="38" y="132" width="44" height="80" rx="6" fill="url(#${k}a)"/>
      <rect x="41" y="98" width="38" height="38" rx="3" fill="url(#${k}b)"/>
      <path d="M44 99V72L62 46l16 18v35z" fill="url(#${k}c)"/>
      <path d="M62 46l16 18v10L62 58z" fill="#fff" opacity=".18"/>
      <rect x="38" y="140" width="44" height="2" fill="#fff" opacity=".5"/>
      ${gloss(44, 146, 56)}`,
      grad('a', '#8b6226', '#f4d691', '#a37a38') + grad('b', '#201210', '#58392f', '#2b1a16') + grad('c', '#7a1630', '#c43e5c', '#8f1f3b'));
    case 'blush': return wrap(`
      <circle cx="60" cy="150" r="56" fill="url(#${k}a)"/>
      <circle cx="60" cy="150" r="46" fill="#f3c7cb"/>
      <circle cx="60" cy="150" r="38" fill="url(#${k}p)"/>
      <path d="M60 150m-30 0a30 30 0 0 1 30-30m0 12a18 18 0 0 0-18 18m0 12a30 30 0 0 0 30 30" stroke="#fff" stroke-opacity=".35" fill="none" stroke-width="2"/>
      <path d="M26 118Q60 98 94 118" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>
      <text x="60" y="190" text-anchor="middle" font-family="Georgia,serif" font-size="6" letter-spacing="2" fill="#7a4a3a">PETAL</text>`,
      grad('a', '#a97b3a', '#f6dd9f', '#c39145') + `<radialGradient id="${k}p" cx=".4" cy=".35"><stop offset="0" stop-color="#f5a7b3"/><stop offset="1" stop-color="#d7647f"/></radialGradient>`);
    case 'perfume': return wrap(`
      <rect x="26" y="76" width="68" height="134" rx="9" fill="url(#${k}a)"/>
      <rect x="32" y="108" width="56" height="96" rx="5" fill="url(#${k}b)" opacity=".9"/>
      <rect x="50" y="62" width="20" height="16" fill="#cfa970"/>
      <rect x="38" y="18" width="44" height="46" rx="7" fill="url(#${k}c)"/>
      ${label(36, 140, 48, 38, 'NUIT D’OR')}
      ${gloss(33, 84, 112)}`,
      grad('a', '#e8bfc2', '#fff0ee', '#ecc9c8') + grad('b', '#b8691f', '#f2a43d', '#c9782a') + grad('c', '#8b6226', '#f6dd9f', '#a37a38'));
    case 'tin': return wrap(`
      <rect x="10" y="170" width="100" height="42" rx="9" fill="url(#${k}a)"/>
      <rect x="8" y="152" width="104" height="26" rx="10" fill="url(#${k}b)"/>
      <rect x="14" y="156" width="92" height="3" fill="#fff" opacity=".45"/>
      <circle cx="60" cy="191" r="14" fill="#fbf0dc"/><text x="60" y="194" text-anchor="middle" font-family="Georgia,serif" font-size="8" fill="#6a4320">HONEY</text>`,
      grad('a', '#a8742e', '#f2c677', '#b9833a') + grad('b', '#c18d44', '#ffe2a4', '#c9944b'));
    case 'brush': return wrap(`
      <path d="M50 214h20l-5-122H55z" fill="url(#${k}a)"/>
      <rect x="49" y="66" width="22" height="32" rx="3" fill="url(#${k}b)"/>
      <path d="M49 70Q42 26 60 10Q78 26 71 70Z" fill="url(#${k}c)"/>
      <path d="M60 10Q52 36 55 70" stroke="#fff" stroke-opacity=".5" fill="none" stroke-width="2"/>`,
      grad('a', '#b86f6a', '#f0b3ad', '#c9807b') + grad('b', '#9aa0a4', '#f1f3f4', '#aeb3b6') + grad('c', '#d9a48e', '#f8e3d6', '#e6b9a3'));
  }
}

/* ---------- DATA ---------- */
const P = [
  { id: 'serum', type: 'serum', name: 'Radiance Drops', kind: 'Vitamin C serum', price: 48, bg: '#f6d9b5', rate: 4.9, n: 1284, desc: 'A weightless, stabilised vitamin C serum that brightens, evens and leaves a soft lit-from-within finish.', sizes: [['15 ml', 28], ['30 ml', 48], ['50 ml', 70]], notes: ['10% vitamin C', 'Rose hip', 'Squalane'] },
  { id: 'jar', type: 'jar', name: 'Cloud Crème', kind: 'Barrier cream', price: 54, bg: '#f4d3d8', rate: 4.8, n: 962, desc: 'A pillowy barrier cream that locks in moisture for 48 hours. Skin feels plush, never greasy.', sizes: [['30 ml', 34], ['50 ml', 54], ['100 ml', 88]], notes: ['Ceramides', 'Peony', 'Shea'] },
  { id: 'tube', type: 'tube', name: 'Soft Melt Balm', kind: 'Multi-use balm', price: 28, bg: '#dfe6d3', rate: 4.9, n: 2210, desc: 'One balm for lips, lids, cuticles and cheeks. It melts on contact and leaves a petal-soft sheen.', sizes: [['Travel 15 ml', 14], ['Tube 75 ml', 28]], notes: ['Raw honey', 'Shea', 'Vitamin E'] },
  { id: 'lip', type: 'lipstick', name: 'Velvet Rouge', kind: 'Satin lipstick', price: 32, bg: '#ecc0c8', rate: 4.7, n: 704, desc: 'A rich satin lipstick in a deep berry rose. Pigment that melts in, comfort that lasts all day.', sizes: [['Berry Rose', 32], ['Garnet', 32], ['Petal Nude', 32]], notes: ['Satin', 'Hydrating', 'Refillable'] },
  { id: 'blush', type: 'blush', name: 'Petal Cheek', kind: 'Powder blush', price: 36, bg: '#f6cfc9', rate: 4.8, n: 1530, desc: 'A silky, buildable blush that melts into skin for a flush that looks like yours, only better.', sizes: [['Peony', 36], ['Apricot', 36], ['Rosewood', 36]], notes: ['Buildable', 'Soft focus', 'Refillable'] },
  { id: 'perfume', type: 'perfume', name: 'Nuit d’Or', kind: 'Eau de parfum', price: 96, bg: '#efd6c4', rate: 4.9, n: 818, desc: 'Amber, oud and a trace of honeyed rose. A candlelit room in a bottle.', sizes: [['10 ml', 32], ['50 ml', 96], ['100 ml', 148]], notes: ['Amber', 'Oud', 'Honeyed rose'] },
  { id: 'tin', type: 'tin', name: 'Honey Salve', kind: 'Lip & hand tin', price: 22, bg: '#f2dcb0', rate: 4.8, n: 640, desc: 'A golden, beeswax-rich salve for dry lips, hands and elbows. Keep one in every bag.', sizes: [['20 g', 22]], notes: ['Beeswax', 'Honey', 'Jojoba'] },
  { id: 'brush', type: 'brush', name: 'Halo Brush', kind: 'Cheek brush', price: 29, bg: '#f3d6cd', rate: 4.7, n: 412, desc: 'Cloud-soft vegan bristles that diffuse powder into skin with no streaks.', sizes: [['Standard', 29]], notes: ['Vegan', 'Hand finished', 'Dense & soft'] },
];
const byId = Object.fromEntries(P.map(p => [p.id, p]));

/* ---------- CART ---------- */
let cart = safe(() => JSON.parse(localStorage.getItem('aurele-cart') || '[]'), []);
const save = () => safe(() => localStorage.setItem('aurele-cart', JSON.stringify(cart)));
const count = () => cart.reduce((a, l) => a + l.qty, 0);
const total = () => cart.reduce((a, l) => a + l.qty * l.price, 0);
let shown = 0, tween;
function setTotal() {
  const to = total(), from = shown, t0 = performance.now();
  cancelAnimationFrame(tween);
  const step = now => {
    const k = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - k, 3);
    shown = from + (to - from) * e;
    $('#total').textContent = eur(shown);
    if (k < 1) tween = requestAnimationFrame(step);
  };
  tween = requestAnimationFrame(step);
}
function sync() {
  $('#cartCount').textContent = count();
  $('#subTotal').textContent = eur(total());
  setTotal(); renderLines(); save();
  const left = Math.max(0, 80 - total());
  $('#shipText').textContent = left ? `Add ${eur(left)} more for complimentary shipping` : 'You’ve unlocked complimentary shipping ✦';
  $('#shipBar').style.width = Math.min(100, total() / 80 * 100) + '%';
}
function addItem(id, size, price, qty = 1) {
  const p = byId[id]; const key = id + '|' + size;
  const l = cart.find(x => x.key === key);
  if (l) l.qty += qty; else cart.push({ key, id, size, price: price ?? p.price, qty });
  $('#cartBtn').classList.remove('bump'); void $('#cartBtn').offsetWidth; $('#cartBtn').classList.add('bump');
  sync();
}
function renderLines() {
  const box = $('#lines');
  if (!cart.length) { box.innerHTML = '<p class="empty">Your basket is waiting<br>for a little glow.</p>'; return; }
  box.innerHTML = cart.map((l, i) => { const p = byId[l.id]; return `
    <div class="line"><div class="thumb" style="background:${p.bg}">${art(p.type)}</div>
      <div><h5>${p.name}</h5><small>${l.size}</small><br>
        <span class="qty"><button data-d="-1" data-i="${i}" aria-label="Less">−</button><span>${l.qty}</span><button data-d="1" data-i="${i}" aria-label="More">+</button></span></div>
      <div class="lp">${eur(l.qty * l.price)}</div></div>`; }).join('');
}
$('#lines').addEventListener('click', e => {
  const b = e.target.closest('button[data-i]'); if (!b) return;
  const l = cart[+b.dataset.i]; l.qty += +b.dataset.d;
  if (l.qty <= 0) cart.splice(+b.dataset.i, 1);
  sync();
});
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }
const openCart = () => { $('#drawer').hidden = false; document.body.classList.add('lock'); };
const closeCart = () => { $('#drawer').hidden = true; document.body.classList.remove('lock'); };
$('#cartBtn').onclick = $('#checkoutBtn').onclick = openCart;
$$('[data-close-cart]').forEach(b => b.onclick = closeCart);
$('#payBtn').onclick = () => toast(cart.length ? 'This is a concept store — checkout is not connected.' : 'Your basket is empty.');
$('#news').onsubmit = e => { e.preventDefault(); toast('Welcome to the atelier ✦'); e.target.reset(); };

/* ---------- SHELF + ARCHES ---------- */
const track = $('#track');
track.innerHTML = P.map(p => `<div class="prod" data-id="${p.id}" tabindex="0" role="button" aria-label="${p.name}, ${eur(p.price)}">${art(p.type)}<div class="tag"><b>${p.name}</b><small>${p.kind} · ${eur(p.price)}</small></div></div>`).join('');
$$('.prod', track).forEach((el, i) => el.style.transitionDelay = (3.1 + i * .12) + 's');
// arches with tiny background bottles
const archBox = $('#arches');
const cols = ['#c98c5a', '#e9a78e', '#a77a4d', '#d8b48a', '#b9645d', '#8a6a46'];
let rs = 7; const rnd = () => (rs = (rs * 9301 + 49297) % 233280) / 233280;
for (let i = 0; i < 6; i++) {
  const a = document.createElement('div'); a.className = 'arch';
  for (let r = 0; r < 3; r++) {
    const y = 34 + r * 20;
    const rack = document.createElement('div'); rack.className = 'rack'; rack.style.top = y + '%';
    let x = 4;
    while (x < 88) { const w = 5 + rnd() * 9, h = 8 + rnd() * 14; const b = document.createElement('div'); b.className = 'bt';
      b.style.cssText = `left:${x}%;width:${w}%;height:${h * 1.5}px;background:${cols[(rnd() * cols.length) | 0]}`; rack.appendChild(b); x += w + 2 + rnd() * 4; }
    a.appendChild(rack);
  }
  archBox.appendChild(a);
}
// parallax on shelf scroll + pointer
const shelf = $('#shelf'), bg = $('#bg');
const parallax = () => { const max = Math.max(1, shelf.scrollWidth - shelf.clientWidth); const k = shelf.scrollLeft / max; bg.style.transform = `translate3d(${-k * bg.offsetWidth * .33}px,0,0)`; };
shelf.addEventListener('scroll', parallax, { passive: true }); addEventListener('resize', parallax);
$('#prev').onclick = () => shelf.scrollBy({ left: -360, behavior: 'smooth' });
$('#next').onclick = () => shelf.scrollBy({ left: 360, behavior: 'smooth' });
// drag-to-pan on empty shelf area (mouse)
shelf.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.target.closest('.prod')) return;
  const sx = e.clientX, sl = shelf.scrollLeft; shelf.classList.add('panning');
  const mv = ev => shelf.scrollLeft = sl - (ev.clientX - sx);
  const up = () => { shelf.classList.remove('panning'); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up);
});
// dust motes
(() => {
  const c = $('#motes'), x = c.getContext('2d'); let W, H, M = [];
  const fit = () => { W = c.width = c.offsetWidth; H = c.height = c.offsetHeight; M = Array.from({ length: Math.round(W / 22) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .4, s: Math.random() * .3 + .08, a: Math.random() * 6.28 })); };
  fit(); addEventListener('resize', fit);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  (function loop() {
    x.clearRect(0, 0, W, H);
    for (const m of M) { m.y -= m.s; m.x += Math.sin(m.a += .01) * .25; if (m.y < -5) { m.y = H + 5; m.x = Math.random() * W; }
      const g = x.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4); g.addColorStop(0, 'rgba(255,225,170,.8)'); g.addColorStop(1, 'rgba(255,225,170,0)');
      x.fillStyle = g; x.beginPath(); x.arc(m.x, m.y, m.r * 4, 0, 6.28); x.fill(); }
    requestAnimationFrame(loop);
  })();
})();

/* ---------- DRAG PRODUCT -> BASKET ---------- */
const basket = $('#basket');
const hit = (x, y) => { const r = basket.getBoundingClientRect(); const px = 30; return x > r.left - px && x < r.right + px && y > r.top - px && y < r.bottom + px; };
track.addEventListener('pointerdown', e => {
  const el = e.target.closest('.prod'); if (!el || (e.button && e.button > 0)) return;
  const p = byId[el.dataset.id]; const r = el.querySelector('.art').getBoundingClientRect();
  const sx = e.clientX, sy = e.clientY; let moved = false, ghost = null;
  const move = ev => {
    const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (!moved && Math.hypot(dx, dy) > 7) {
      moved = true; ghost = document.createElement('div'); ghost.className = 'ghost';
      ghost.style.width = r.width + 'px'; ghost.innerHTML = art(p.type); document.body.appendChild(ghost);
      el.classList.add('lifted'); basket.classList.add('ready');
    }
    if (moved) {
      ghost.style.transform = `translate(${r.left + dx}px,${r.top + dy}px) scale(1.12) rotate(${Math.max(-14, Math.min(14, dx * .04))}deg)`;
      basket.classList.toggle('hot', hit(ev.clientX, ev.clientY));
    }
  };
  const up = ev => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    basket.classList.remove('ready', 'hot');
    if (!moved) { openQuick(p); return; }
    el.classList.remove('lifted');
    if (hit(ev.clientX, ev.clientY)) {
      const b = basket.getBoundingClientRect(), gw = r.width * .35;
      ghost.classList.add('in');
      ghost.style.transform = `translate(${b.left + b.width / 2 - gw / 2}px,${b.top + b.height * .25}px) scale(.35)`; ghost.style.opacity = '0';
      setTimeout(() => { ghost.remove(); addItem(p.id, p.sizes[p.sizes.length > 1 ? 1 : 0][0], p.sizes[p.sizes.length > 1 ? 1 : 0][1]); basket.classList.remove('pop'); void basket.offsetWidth; basket.classList.add('pop'); toast(`${p.name} added to your basket`); }, 560);
    } else {
      ghost.classList.add('back'); ghost.style.transform = `translate(${r.left}px,${r.top}px) scale(1)`; setTimeout(() => ghost.remove(), 560);
    }
  };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  e.preventDefault();
});
track.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const el = e.target.closest('.prod'); if (el) { e.preventDefault(); openQuick(byId[el.dataset.id]); } } });
basket.onclick = openCart;

/* ---------- QUICK VIEW ---------- */
let cur = null, curSize = 0;
function openQuick(p) {
  cur = p; curSize = p.sizes.length > 1 ? 1 : 0;
  $('#qArt').style.background = `radial-gradient(80% 70% at 50% 30%,#fff9,transparent),${p.bg}`;
  $('#qArt').innerHTML = art(p.type) + '<div class="plate"></div>';
  $('#qKind').textContent = p.kind; $('#qName').textContent = p.name;
  $('#qStars').textContent = '★★★★★'; $('#qRate').textContent = `${p.rate} · ${p.n.toLocaleString()} reviews`;
  $('#qDesc').textContent = p.desc;
  $('#qNotes').innerHTML = p.notes.map(n => `<li>${n}</li>`).join('');
  const sz = $('#qSizes'); sz.innerHTML = p.sizes.map((s, i) => `<button class="size${i === curSize ? ' on' : ''}" data-i="${i}"><span>${s[0]}</span><span>${eur(s[1])}</span></button>`).join('');
  $('#modal').hidden = false; document.body.classList.add('lock');
}
$('#qSizes').addEventListener('click', e => { const b = e.target.closest('.size'); if (!b) return; curSize = +b.dataset.i; $$('.size').forEach((s, i) => s.classList.toggle('on', i === curSize)); });
const closeQuick = () => { $('#modal').hidden = true; document.body.classList.remove('lock'); };
$$('[data-close]').forEach(b => b.onclick = closeQuick);
$('#qAdd').onclick = () => { const s = cur.sizes[curSize]; addItem(cur.id, s[0], s[1]); closeQuick(); toast(`${cur.name} added to your basket`); };
$('#qBuy').onclick = () => { const s = cur.sizes[curSize]; addItem(cur.id, s[0], s[1]); closeQuick(); openCart(); };
addEventListener('keydown', e => { if (e.key === 'Escape') { closeQuick(); closeCart(); } });

/* ---------- COLLECTION GRID ---------- */
$('#grid').innerHTML = P.map((p, i) => `<article class="card reveal" data-id="${p.id}" style="background:${p.bg};transition-delay:${(i % 4) * .08}s"><div style="position:absolute;inset:0;background:radial-gradient(70% 50% at 50% 35%,#fff8,transparent)"></div>${art(p.type)}<h4>${p.name}</h4><p>${p.kind}</p><div class="row"><span class="price">${eur(p.price)}</span><button class="add" data-add="${p.id}">Add</button></div></article>`).join('');
$('#grid').addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add) { const p = byId[add.dataset.add]; const s = p.sizes[p.sizes.length > 1 ? 1 : 0]; addItem(p.id, s[0], s[1]); toast(`${p.name} added to your basket`); e.stopPropagation(); return; }
  const c = e.target.closest('.card'); if (c) openQuick(byId[c.dataset.id]);
});

/* ---------- SCROLL EFFECTS ---------- */
const mt = $('#manifestoText'); mt.innerHTML = mt.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
const words = $$('.w', mt);
const onScroll = () => {
  $('#nav').classList.toggle('solid', scrollY > innerHeight * .8);
  const r = mt.getBoundingClientRect(), k = (innerHeight * .85 - r.top) / (r.height + innerHeight * .35);
  const n = Math.round(Math.max(0, Math.min(1, k)) * words.length);
  words.forEach((w, i) => w.classList.toggle('on', i < n));
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
$$('.reveal').forEach(el => io.observe(el));

/* ---------- OPENING SEQUENCE ---------- */
const gate = $('#gate'); let done = false;
$('#gateWord').innerHTML = 'AURÉLE'.split('').map((c, i) => `<span style="animation-delay:${.3 + i * .12}s">${c}</span>`).join('');
function finish(fast) {
  if (done) return; done = true; clearTimeout(finish.t1); clearTimeout(finish.t2);
  document.body.classList.add('loaded');
  if (fast) { gate.classList.add('gone'); document.body.classList.remove('intro-on'); $$('.prod').forEach(e => e.style.transitionDelay = '0s'); return; }
  gate.classList.add('leave');
  setTimeout(() => { gate.classList.add('gone'); document.body.classList.remove('intro-on'); }, 2400);
}
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (reduced) finish(true);
else {
  finish.t1 = setTimeout(() => gate.classList.add('show-arch'), 2300);
  finish.t2 = setTimeout(() => finish(false), 3700);
  $('#gateSkip').onclick = () => finish(true);
}
sync(); shown = total(); $('#total').textContent = eur(shown);
parallax();
})();
