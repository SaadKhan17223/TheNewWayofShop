import '@fontsource/bodoni-moda/400.css';
import '@fontsource/bodoni-moda/500.css';
import '@fontsource/bodoni-moda/600.css';
import '@fontsource/bodoni-moda/400-italic.css';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './style.css';
import { gsap } from 'gsap';
import { PRODUCTS, byId, bottleSVG } from './products.js';
import { CONFIG } from './config.js';

/* ───────────────────────── Product art: 3D sprites or SVG ───────────────────────── */
let sprites = null; // Map id -> png data url, once the 3D bottles are rendered
let world = null; // the three.js module, once loaded
function bottleArt(p, cls = '') {
  const src = sprites?.get(p.id);
  if (src) return `<img class="bottle bottle-3d ${cls}" src="${src}" alt="" draggable="false" decoding="async" />`;
  return bottleSVG(p, cls);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
const want3D = (CONFIG.productArt === '3d' || CONFIG.intro === '3d') && webglOK();
const load3D = want3D
  ? (async () => {
      const [mod] = await Promise.all([
        import('./three-world.js'),
        document.fonts.load('500 40px "Bodoni Moda"'),
        document.fonts.load('italic 400 40px "Bodoni Moda"'),
        document.fonts.load('500 20px "Hanken Grotesk Variable"'),
      ]);
      world = mod;
      return mod;
    })().catch((e) => { console.warn('3D unavailable, using SVG art', e); return null; })
  : Promise.resolve(null);
load3D.then(async (mod) => {
  if (!mod || CONFIG.productArt !== '3d') return;
  try {
    sprites = await mod.renderSprites(PRODUCTS);
    applyArt();
  } catch (e) { console.warn('Could not render 3D bottles, keeping SVG art', e); }
});
function applyArt() {
  buildBelt();
  buildIndex();
  renderTray();
  renderDrawer();
}

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (n) => '€' + n.toFixed(2);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const body = document.body;

/* ───────────────────────── Cart state ───────────────────────── */
const cart = new Map(); // key -> { key, ids, name, sub, unit, qty }
const cartTotal = () => [...cart.values()].reduce((s, l) => s + l.unit * l.qty, 0);
const cartUnits = () => [...cart.values()].reduce((s, l) => s + l.ids.length * l.qty, 0);

function partnerFor(p) {
  const i = PRODUCTS.indexOf(p);
  // pair perfumes with a candle or mist, and everything else with a perfume
  const isScent = /parfum|Extrait|toilette/i.test(p.kind);
  const pool = PRODUCTS.filter((q) => q !== p && (isScent ? !/parfum|Extrait|toilette/i.test(q.kind) : /parfum/i.test(q.kind)));
  return pool[i % pool.length];
}
function setFor(p) {
  const picks = ['night-jasmine', 'incense-nine', 'milk-musk', 'cedar-hour'].map(byId).filter((q) => q !== p);
  return [picks[0], picks[1]];
}
function bundleOptions(p) {
  const partner = partnerFor(p);
  const [s1, s2] = setFor(p);
  const two = p.price * 2;
  const pair = p.price + partner.price;
  const set = p.price + s1.price + s2.price;
  return [
    { id: 'one', title: 'One', sub: p.size, ids: [p.id], full: p.price, price: p.price, name: p.name },
    { id: 'two', title: 'Two of this', sub: 'Keep one, give one. Save 10%', ids: [p.id, p.id], full: two, price: two * 0.9, name: `${p.name}, two` },
    { id: 'pair', title: `Pair with ${partner.name}`, sub: `${partner.kind}. Save 10%`, ids: [p.id, partner.id], full: pair, price: pair * 0.9, name: `${p.name} + ${partner.name}` },
    { id: 'set', title: 'The late evening set', sub: `With ${s1.name} and ${s2.name}. Save 15%`, ids: [p.id, s1.id, s2.id], full: set, price: set * 0.85, name: `${p.name} evening set` },
  ];
}
function addLine(opt) {
  const key = opt.id === 'one' ? opt.ids[0] : `${opt.ids.join('+')}:${opt.id}`;
  const line = cart.get(key);
  if (line) line.qty += 1;
  else cart.set(key, { key, ids: opt.ids, name: opt.name, sub: opt.sub, unit: Math.round(opt.price * 100) / 100, qty: 1 });
  syncCart();
}
const addSingle = (p) => addLine(bundleOptions(p)[0]);

/* ───────────────────────── Register + tray ───────────────────────── */
const regEl = $('.reg-total');
const regState = { v: 0 };
function syncCart({ bump = true } = {}) {
  const total = cartTotal();
  const units = cartUnits();
  gsap.to(regState, {
    v: total, duration: REDUCED ? 0 : 0.9, ease: 'power3.out',
    onUpdate: () => (regEl.textContent = money(regState.v)),
  });
  if (bump) {
    const reg = $('.register');
    reg.classList.remove('is-bump'); void reg.offsetWidth; reg.classList.add('is-bump');
  }
  $('.tray-count').textContent = units;
  if (bump && units) gsap.fromTo('.tray-count', { scale: 1.5 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
  $$('.btn-checkout').forEach((b) => (b.disabled = units === 0));
  renderTray();
  renderDrawer();
}

const trayEl = $('#tray');
const trayItems = $('.tray-items');
let lastTrayCount = 0;
function renderTray() {
  const ids = [];
  for (const l of cart.values()) for (let q = 0; q < l.qty; q++) ids.push(...l.ids);
  const shown = ids.slice(-7);
  trayEl.classList.toggle('has-items', ids.length > 0);
  const more = $('.tray-more');
  more.textContent = `+${ids.length - shown.length}`;
  more.classList.toggle('is-on', ids.length > shown.length);
  trayItems.innerHTML = '';
  const n = shown.length;
  const spacing = Math.min(15, 84 / Math.max(n, 1));
  shown.forEach((id, i) => {
    const p = byId(id);
    const el = document.createElement('div');
    el.className = 'tray-item';
    const back = i % 2 === 1 && n > 3;
    const x = 50 + (i - (n - 1) / 2) * spacing;
    el.style.left = `${x}%`;
    el.style.bottom = back ? '14px' : '0px';
    el.style.zIndex = back ? 1 : 2;
    el.style.transform = `rotate(${((i * 37) % 9) - 4}deg) scale(${back ? 0.88 : 1})`;
    el.innerHTML = bottleArt(p);
    trayItems.appendChild(el);
  });
  if (ids.length > lastTrayCount && trayItems.lastElementChild && !REDUCED) {
    gsap.from(trayItems.lastElementChild, { y: -50, scaleY: 1.15, duration: 0.7, ease: 'bounce.out' });
  }
  lastTrayCount = ids.length;
}

/* ───────────────────────── Wall: niches + motes ───────────────────────── */
function buildNiches() {
  const wrap = $('.niches');
  const seeds = [3, 7, 11, 5, 9];
  for (let n = 0; n < 5; n++) {
    const niche = document.createElement('div');
    niche.className = 'niche' + (n === 2 ? ' is-center' : '');
    niche.innerHTML = '<div class="niche-light"></div>';
    const shelves = [0.34, 0.56, 0.78];
    shelves.forEach((t, si) => {
      const shelf = document.createElement('div');
      shelf.className = 'shelf';
      shelf.style.top = `${t * 100}%`;
      const row = document.createElement('div');
      row.className = 'shelf-row';
      row.style.bottom = `calc(${(1 - t) * 100}% )`;
      const count = 4 + ((seeds[n] + si) % 3);
      for (let k = 0; k < count; k++) {
        const i = document.createElement('i');
        const r = ((seeds[n] * 13 + k * 7 + si * 5) % 10) / 10;
        i.style.width = `${8 + r * 10}px`;
        i.style.height = `${18 + ((r * 31) % 1) * 26}px`;
        row.appendChild(i);
      }
      niche.appendChild(row);
      niche.appendChild(shelf);
    });
    wrap.appendChild(niche);
  }
}

function startMotes() {
  const c = $('.motes');
  const ctx = c.getContext('2d');
  let w, h, dpr;
  const parts = [];
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener('resize', resize);
  for (let i = 0; i < 70; i++) {
    parts.push({ x: Math.random(), y: Math.random(), r: 0.5 + Math.random() * 1.6, s: 0.004 + Math.random() * 0.012, d: Math.random() * Math.PI * 2, a: 0.2 + Math.random() * 0.6 });
  }
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(c);
  let last = performance.now();
  const tick = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (visible) {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.s * dt * 2;
        p.d += dt * 0.6;
        p.x += Math.sin(p.d) * 0.0004;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        const cx = p.x * w, cy = p.y * h;
        const beam = Math.max(0, 1 - Math.abs(p.x - 0.5) * 1.7);
        const tw = 0.6 + 0.4 * Math.sin(t / 500 + p.d * 3);
        ctx.globalAlpha = p.a * tw * (0.25 + beam * 0.75);
        ctx.fillStyle = '#ffd9a0';
        ctx.beginPath(); ctx.arc(cx, cy, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (!REDUCED) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ───────────────────────── Headline split ───────────────────────── */
function splitHeadline() {
  const h = $('.headline');
  const words = h.textContent.trim().split(' ');
  h.innerHTML = words
    .map((w) => `<span class="w" aria-hidden="true">${[...w].map((c) => `<span class="ch">${c}</span>`).join('')}</span>`)
    .join(' ');
}

/* ───────────────────────── Belt ───────────────────────── */
const belt = $('.belt');
const track = $('.belt-track');
const beltState = { x: 0, v: 0, target: 34, paused: false, hover: false, dragging: false, nudge: 0 };
let setW = 0;

function itemHTML(p) {
  return `
    <div class="item-bottle">${bottleArt(p)}</div>
    <div class="coaster"></div>
    <div class="tag"><b>${p.name}</b><span>${money(p.price)}</span></div>`;
}
function buildBelt() {
  track.innerHTML = '';
  const itemW = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--item-w')) || 150;
  setW = itemW * PRODUCTS.length;
  const sets = Math.max(3, Math.ceil(innerWidth / setW) + 2);
  for (let s = 0; s < sets; s++) {
    PRODUCTS.forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'item';
      b.dataset.id = p.id;
      b.setAttribute('role', 'listitem');
      b.setAttribute('aria-label', `${p.name}, ${p.kind}, ${money(p.price)}. Open details`);
      if (s > 0) b.tabIndex = -1;
      b.innerHTML = itemHTML(p);
      track.appendChild(b);
    });
  }
}
function beltLoop() {
  let last = performance.now();
  const tick = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    const goal = beltState.paused || beltState.dragging || REDUCED ? 0 : beltState.hover ? beltState.target * 0.25 : beltState.target;
    beltState.v += (goal - beltState.v) * Math.min(1, dt * 3);
    beltState.x += beltState.v * dt;
    const pos = (((beltState.x + beltState.nudge) % setW) + setW) % setW;
    track.style.transform = `translate3d(${-pos - setW * 0.5}px,0,0)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
belt.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && (beltState.hover = true));
belt.addEventListener('pointerleave', () => (beltState.hover = false));
$$('.ctl[data-dir]').forEach((b) =>
  b.addEventListener('click', () => {
    const itemW = setW / PRODUCTS.length;
    gsap.to(beltState, { nudge: beltState.nudge + Number(b.dataset.dir) * itemW * 2, duration: 0.9, ease: 'power3.out' });
  })
);
$('.ctl-pause').addEventListener('click', (e) => {
  beltState.paused = !beltState.paused;
  e.currentTarget.setAttribute('aria-pressed', String(beltState.paused));
  e.currentTarget.setAttribute('aria-label', beltState.paused ? 'Play belt' : 'Pause belt');
});

/* ───────────────────────── Drag and drop ───────────────────────── */
let suppressClick = false;
track.addEventListener('pointerdown', (e) => {
  const item = e.target.closest('.item');
  if (!item || e.button > 0) return;
  const p = byId(item.dataset.id);
  const sx = e.clientX, sy = e.clientY;
  let mode = null; // 'scrub' | 'lift'
  let ghost, gx, gy, offX, offY, vx = 0, rot = 0, lastX = sx, lastT = performance.now(), raf;
  const startNudge = beltState.nudge;
  item.setPointerCapture(e.pointerId);

  const lift = () => {
    mode = 'lift';
    beltState.dragging = true;
    const r = item.querySelector('.item-bottle').getBoundingClientRect();
    offX = sx - r.left; offY = sy - r.top;
    gx = r.left; gy = r.top;
    ghost = document.createElement('div');
    ghost.className = 'ghost';
    ghost.innerHTML = bottleArt(p);
    ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
    document.body.appendChild(ghost);
    gsap.set(ghost, { x: gx, y: gy });
    gsap.fromTo(ghost, { scale: 1 }, { scale: 1.12, duration: 0.35, ease: 'back.out(2)' });
    item.classList.add('is-lifted');
    trayEl.classList.add('is-armed');
    const follow = () => {
      rot += (Math.max(-22, Math.min(22, vx * 0.04)) - rot) * 0.18;
      vx *= 0.88;
      gsap.set(ghost, { x: gx, y: gy, rotation: rot });
      raf = requestAnimationFrame(follow);
    };
    raf = requestAnimationFrame(follow);
  };

  const overTray = (x, y) => {
    const r = trayEl.getBoundingClientRect();
    return x > r.left - 40 && x < r.right + 40 && y > r.top - 70 && y < r.bottom + 30;
  };

  const move = (ev) => {
    const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (!mode) {
      if (Math.hypot(dx, dy) < 7) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.3) mode = 'scrub';
      else lift();
    }
    if (mode === 'scrub') {
      beltState.dragging = true;
      beltState.nudge = startNudge - dx;
    } else if (mode === 'lift') {
      const now = performance.now();
      vx = ((ev.clientX - lastX) / Math.max(1, now - lastT)) * 1000;
      lastX = ev.clientX; lastT = now;
      gx = ev.clientX - offX; gy = ev.clientY - offY;
      trayEl.classList.toggle('is-over', overTray(ev.clientX, ev.clientY));
    }
  };

  const up = (ev) => {
    item.removeEventListener('pointermove', move);
    item.removeEventListener('pointerup', up);
    item.removeEventListener('pointercancel', up);
    if (!mode) return; // a plain click: let the click handler open the sheet
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 50);
    beltState.dragging = false;
    if (mode === 'scrub') return;
    cancelAnimationFrame(raf);
    trayEl.classList.remove('is-armed', 'is-over');
    const dropped = ev.type === 'pointerup' && overTray(ev.clientX, ev.clientY);
    if (dropped) {
      const tr = trayItems.getBoundingClientRect();
      const tw = ghost.offsetWidth, th = ghost.offsetHeight;
      gsap.to(ghost, {
        x: tr.left + tr.width / 2 - tw / 2, y: tr.bottom - th * 0.75, scale: 0.4, rotation: 0, opacity: 0.0,
        duration: 0.45, ease: 'power2.in',
        onComplete: () => { ghost.remove(); item.classList.remove('is-lifted'); addSingle(p); toast(`${p.name} is on your tray`); },
      });
    } else {
      const r = item.querySelector('.item-bottle').getBoundingClientRect();
      gsap.to(ghost, {
        x: r.left, y: r.top, scale: 1, rotation: 0, duration: 0.55, ease: 'power3.inOut',
        onComplete: () => { ghost.remove(); item.classList.remove('is-lifted'); },
      });
    }
  };

  item.addEventListener('pointermove', move);
  item.addEventListener('pointerup', up);
  item.addEventListener('pointercancel', up);
});
track.addEventListener('click', (e) => {
  const item = e.target.closest('.item');
  if (!item || suppressClick) return;
  openSheet(byId(item.dataset.id), item);
});
track.addEventListener('dragstart', (e) => e.preventDefault());

/* ───────────────────────── Overlays ───────────────────────── */
let lastFocus = null;
function openOverlay(el) {
  lastFocus = document.activeElement;
  el.hidden = false;
  body.classList.add('is-locked');
  requestAnimationFrame(() => $('.sheet-close', el)?.focus({ preventScroll: true }));
}
function closeOverlay(el, after) {
  const panel = el.querySelector('.sheet-panel, .drawer-panel, .printer');
  const back = el.querySelector('[class$="backdrop"]');
  const isDrawer = el.id === 'drawer';
  gsap.to(panel, { opacity: 0, x: isDrawer ? 60 : 0, scale: isDrawer ? 1 : 0.97, duration: 0.3, ease: 'power2.in' });
  gsap.to(back, {
    opacity: 0, duration: 0.3,
    onComplete: () => {
      el.hidden = true;
      if (el.id === 'sheet') world?.unmountViewer();
      gsap.set([panel, back], { clearProps: 'all' });
      if (!$$('.sheet, .drawer, .receipt').some((o) => !o.hidden)) body.classList.remove('is-locked');
      lastFocus?.focus?.({ preventScroll: true });
      after?.();
    },
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const open = ['#receipt', '#sheet', '#drawer'].map((s) => $(s)).find((o) => !o.hidden);
  if (open) open.id === 'receipt' ? closeReceipt(false) : closeOverlay(open);
});
$$('[data-close]', $('#sheet')).forEach((b) => b.addEventListener('click', () => closeOverlay($('#sheet'))));
$$('[data-close]', $('#drawer')).forEach((b) => b.addEventListener('click', () => closeOverlay($('#drawer'))));

/* Product sheet */
const sheet = $('#sheet');
let sheetProduct = null;
const REVIEWS = [
  ['Mira K.', 'Strangers stop me on the stairs to ask what it is. I keep it a secret.'],
  ['Jonah R.', 'Lasts from dinner until I get home. Softer by the end, which I like.'],
  ['Léa D.', 'Bought it for the bottle, kept buying it for the dry-down.'],
  ['Sami A.', 'Smells expensive without shouting. My partner steals it.'],
  ['Inès B.', 'The candle fills the whole flat in twenty minutes.'],
  ['Theo W.', 'A winter scent that somehow works in June too.'],
];
function openSheet(p, from) {
  sheetProduct = p;
  const stage = $('.sheet-stage', sheet);
  $('.sheet-bottle', sheet).innerHTML = bottleSVG(p);
  const live = world && CONFIG.productArt === '3d';
  stage.classList.toggle('is-3d', !!live);
  $('.sheet-caption', sheet).textContent = live ? 'Drag to turn it in the light' : `Poured by hand in Paris, ${p.size}`;
  $('.sheet-kind', sheet).textContent = `${p.kind}, ${p.size}`;
  $('.sheet-name', sheet).textContent = p.name;
  $('.sheet-line', sheet).textContent = p.line;
  $('.sheet-rating', sheet).innerHTML = `<span class="stars" aria-hidden="true">★★★★★</span><span>${p.rating} from ${p.reviews} reviews</span>`;
  $('.sheet-notes', sheet).innerHTML = ['top', 'heart', 'base']
    .map((k) => `<div><dt>${{ top: 'Opening', heart: 'Heart', base: 'Dry-down' }[k]}</dt><dd>${p.notes[k]}</dd></div>`)
    .join('');
  $('.options', sheet).innerHTML = bundleOptions(p)
    .map(
      (o, i) => `<label class="opt"><input type="radio" name="bundle" value="${o.id}" ${i === 0 ? 'checked' : ''}/>
        <span class="dot"></span><span><b>${o.title}</b><small>${o.sub}</small></span>
        <span class="price">${o.full !== o.price ? `<s>${money(o.full)}</s>` : ''}${money(o.price)}</span></label>`
    )
    .join('');
  const off = PRODUCTS.indexOf(p) % 4;
  $('.reviews', sheet).innerHTML = REVIEWS.slice(off, off + 3)
    .map(([n, t]) => `<article class="review"><span class="stars" aria-hidden="true">★★★★★</span><p>“${t}”</p><footer><span class="avatar">${n[0]}${n.split(' ')[1][0]}</span>${n}</footer></article>`)
    .join('');
  openOverlay(sheet);
  if (live) world.mountViewer($('.sheet-view', sheet), p);
  if (!REDUCED) {
    const tl = gsap.timeline();
    tl.from($('.sheet-backdrop', sheet), { opacity: 0, duration: 0.35 })
      .from($('.sheet-panel', sheet), { opacity: 0, y: 30, scale: 0.97, duration: 0.55, ease: 'power3.out' }, 0)
      .from($('.sheet-bottle', sheet), { y: 80, rotation: -8, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.15)
      .from($('.sheet-plate', sheet), { scaleX: 0.6, opacity: 0, duration: 0.7, ease: 'power3.out' }, 0.15)
      .from($$('.sheet-info > *', sheet), { y: 14, opacity: 0, stagger: 0.04, duration: 0.5, ease: 'power2.out' }, 0.2);
  }
}
function selectedOption() {
  const v = $('input[name="bundle"]:checked', sheet)?.value || 'one';
  return bundleOptions(sheetProduct).find((o) => o.id === v);
}
$('[data-act="add"]', sheet).addEventListener('click', () => {
  const o = selectedOption();
  addLine(o);
  toast(`${o.name} is on your tray`);
  closeOverlay(sheet);
});
$('[data-act="buy"]', sheet).addEventListener('click', () => {
  addLine(selectedOption());
  closeOverlay(sheet, () => openReceipt());
});

/* Drawer */
const drawer = $('#drawer');
function renderDrawer() {
  drawer.classList.toggle('is-empty', cart.size === 0);
  $('.drawer-lines', drawer).innerHTML = [...cart.values()]
    .map(
      (l) => `<li class="line" data-key="${l.key}">
        <div class="line-thumb">${bottleArt(byId(l.ids[0]))}</div>
        <div><b>${l.name}</b><small>${l.sub}</small></div>
        <div class="line-right">${money(l.unit * l.qty)}
          <div class="qty"><button type="button" data-q="-1" aria-label="One fewer ${l.name}">−</button><span>${l.qty}</span><button type="button" data-q="1" aria-label="One more ${l.name}">+</button></div>
        </div></li>`
    )
    .join('');
  $('.drawer-sum', drawer).textContent = money(cartTotal());
}
$('.drawer-lines', drawer).addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]');
  if (!b) return;
  const key = b.closest('.line').dataset.key;
  const l = cart.get(key);
  l.qty += Number(b.dataset.q);
  if (l.qty <= 0) cart.delete(key);
  syncCart();
});
$('.tray-chip').addEventListener('click', () => {
  openOverlay(drawer);
  if (!REDUCED) {
    gsap.from($('.drawer-backdrop', drawer), { opacity: 0, duration: 0.3 });
    gsap.from($('.drawer-panel', drawer), { x: '100%', duration: 0.6, ease: 'power4.out' });
  }
});
$('.drawer-foot .btn-checkout').addEventListener('click', () => closeOverlay(drawer, () => openReceipt()));
$('.register .btn-checkout').addEventListener('click', () => openReceipt());

/* Receipt */
const receipt = $('#receipt');
function barcode(seed) {
  let s = seed, x = 0, out = '';
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  while (x < 196) {
    const w = 1 + Math.floor(rnd() * 3);
    out += `<rect x="${x}" y="0" width="${w}" height="44" fill="#241318"/>`;
    x += w + 1 + Math.floor(rnd() * 3);
  }
  return `<svg viewBox="0 0 200 44" aria-hidden="true">${out}</svg>`;
}
function openReceipt() {
  if (!cart.size) return;
  receipt.classList.remove('is-done');
  const order = Math.floor(100000 + Math.random() * 899999);
  const now = new Date();
  const date = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const lines = [...cart.values()];
  const full = lines.reduce((s, l) => s + l.ids.reduce((a, id) => a + byId(id).price, 0) * l.qty, 0);
  const total = cartTotal();
  const thumbs = [...new Set(lines.flatMap((l) => l.ids))].slice(0, 6).map((id) => bottleArt(byId(id))).join('');
  $('#paper').innerHTML = `
    <div class="p-row p-mark">NOCTÉ</div>
    <div class="p-row p-title">Evening receipt</div>
    <div class="p-row p-meta">${date}, ${time}<br/>Order ${order}</div>
    <hr class="p-row p-rule"/>
    <div class="p-row p-thumbs">${thumbs}</div>
    <hr class="p-row p-rule"/>
    ${lines.map((l) => `<div class="p-row p-line"><span>${l.qty > 1 ? l.qty + ' × ' : ''}${l.name}<small>${l.sub}</small></span><span>${money(l.unit * l.qty)}</span></div>`).join('')}
    <hr class="p-row p-rule"/>
    ${full - total > 0.004 ? `<div class="p-row p-sub"><span>Bundle savings</span><span>−${money(full - total)}</span></div>` : ''}
    <div class="p-row p-sub"><span>Gift wrap</span><span>Free</span></div>
    <div class="p-row p-total"><span>Total</span><span>${money(total)}</span></div>
    <div class="p-row p-bar">${barcode(order)}</div>
    <div class="p-row p-foot"><em>Wear the evening.</em>Sample receipt. No payment was taken.</div>`;
  openOverlay(receipt);
  $('.printer-close', receipt).focus({ preventScroll: true });
  const wrap = $('.paper-wrap', receipt);
  const rows = $$('.p-row', receipt);
  if (REDUCED) { receipt.classList.add('is-done'); return; }
  wrap.style.overflow = 'hidden';
  const tl = gsap.timeline({ onComplete: () => { wrap.style.overflow = ''; receipt.classList.add('is-done'); } });
  tl.from($('.receipt-backdrop', receipt), { opacity: 0, duration: 0.35 })
    .from($('.printer', receipt), { y: 40, opacity: 0, scale: 0.96, duration: 0.6, ease: 'power3.out' }, 0)
    .from($('.printer-actions', receipt), { opacity: 0, duration: 0.4 }, 0.2)
    .from('#paper', { yPercent: -100, duration: 0.25 + rows.length * 0.13, ease: 'steps(' + rows.length * 3 + ')' }, 0.45)
    .from(rows, { opacity: 0, duration: 0.05, stagger: 0.13 }, 0.5);
}
function closeReceipt(clear) {
  closeOverlay(receipt, () => {
    if (clear) { cart.clear(); syncCart({ bump: false }); toast('Thank you. Your tray is clear.'); }
  });
}
$('[data-act="print"]', receipt).addEventListener('click', () => window.print());
$('[data-act="done"]', receipt).addEventListener('click', () => closeReceipt(true));
$('.printer-close', receipt).addEventListener('click', () => closeReceipt(false));

/* Toast */
let toastT;
function toast(msg) {
  const t = $('.toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('is-on'), 2200);
}

/* ───────────────────────── Index list ───────────────────────── */
function buildIndex() {
  $('.index-list').innerHTML = PRODUCTS.map(
    (p) => `<li><button type="button" class="row" data-id="${p.id}">
      <span class="row-thumb">${bottleArt(p)}</span>
      <span class="row-name">${p.name}<small>${p.kind}, ${p.size}</small></span>
      <span class="row-notes">${p.notes.top}, ${p.notes.heart.toLowerCase()}, ${p.notes.base.toLowerCase()}</span>
      <span class="row-price">${money(p.price)}</span>
      <span class="row-add">View</span>
    </button></li>`
  ).join('');
}
$('.index-list').addEventListener('click', (e) => {
  const r = e.target.closest('.row');
  if (r) openSheet(byId(r.dataset.id), r);
});

/* ───────────────────────── Top bar ───────────────────────── */
addEventListener('scroll', () => $('.topbar').classList.toggle('is-scrolled', scrollY > 40), { passive: true });

/* ───────────────────────── Opening sequence ───────────────────────── */
function sceneIn(fast = false) {
  const lights = $$('.niche-light');
  const order = [2, 1, 3, 0, 4];
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to('.letterbox', { scaleY: 0, duration: 1.2, ease: 'power3.inOut' }, 0);
  order.forEach((idx, k) => {
    const L = lights[idx];
    if (!L) return;
    const at = 0.15 + k * 0.22;
    tl.to(L, { opacity: 0.7, duration: 0.05 }, at)
      .to(L, { opacity: 0.1, duration: 0.06 }, at + 0.06)
      .to(L, { opacity: 0.85, duration: 0.05 }, at + 0.16)
      .to(L, { opacity: 0.3, duration: 0.05 }, at + 0.22)
      .to(L, { opacity: 1, duration: 0.6, ease: 'power2.out' }, at + 0.3);
  });
  tl.from('.niches', { scale: 1.06, filter: 'blur(6px) saturate(0.6)', duration: 2.4, ease: 'power2.out', transformOrigin: '50% 100%' }, 0)
    .from('.headline .ch', { yPercent: 110, opacity: 0, rotateX: -70, duration: 1.1, stagger: 0.035, transformOrigin: '50% 100%' }, 0.5)
    .from('.lede', { opacity: 0, y: 12, duration: 0.8 }, 1.1)
    .from('.topbar', { opacity: 0, y: -16, duration: 0.8 }, 0.9)
    .from('.item', { y: -60, opacity: 0, duration: 0.9, stagger: { each: 0.05, from: 'center' }, ease: 'back.out(1.4)' }, 0.8)
    .from('.counter > *', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1 }, 1.2)
    .from('.belt-controls', { opacity: 0, duration: 0.6 }, 1.6);
  if (fast) tl.timeScale(2.2);
  return tl;
}

function runIntro() {
  const intro = $('#intro');
  let done = false;
  let tl = null;
  let scene3d = null;
  const finish = () => {
    if (done) return;
    done = true;
    scene3d?.dispose();
    intro.remove();
    body.classList.remove('is-intro');
  };
  if (REDUCED) {
    gsap.set('.niche-light', { opacity: 1 });
    gsap.set('.letterbox', { scaleY: 0 });
    finish();
    return;
  }
  gsap.set('.niche-light', { opacity: 0 });

  // Shared first beat: one line of copy while the 3D world loads behind it.
  const opening = gsap.timeline();
  opening
    .fromTo('.intro-line .wd', { opacity: 0, y: 10, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.12, ease: 'power2.out' }, 0.3)
    .to('.intro-line', { opacity: 0, y: -8, filter: 'blur(6px)', duration: 0.7, ease: 'power2.in' }, 1.9);

  const skip = () => {
    opening.kill();
    tl?.kill();
    gsap.to(intro, { opacity: 0, duration: 0.45, onComplete: finish });
    sceneIn(true);
  };
  $('.intro-skip').addEventListener('click', skip);

  const run2D = () => {
    tl = gsap.timeline({ delay: Math.max(0, 2.5 - opening.time()) });
    tl.to('.intro-match', { opacity: 1, duration: 0.08 }, 0)
      .fromTo('.intro-match', { scale: 0.4, y: 10 }, { scale: 1, y: 0, duration: 0.5, ease: 'back.out(3)' }, 0)
      .fromTo('.intro-glow', { opacity: 0, scale: 0.1 }, { opacity: 1, scale: 1, duration: 1.6, ease: 'expo.out' }, 0)
      .fromTo('.intro-mark span', { opacity: 0, y: 50, filter: 'blur(16px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.3, stagger: 0.1, ease: 'power3.out' }, 0.25)
      .fromTo('.intro-mark', { letterSpacing: '0.3em' }, { letterSpacing: '0.08em', duration: 2.2, ease: 'power3.out' }, 0.25)
      .to('.intro-sub', { opacity: 1, duration: 0.9 }, 1.15)
      .to('.intro-glow', { scale: 4, opacity: 0, duration: 1.4, ease: 'power2.in' }, 2.45)
      .to(['.intro-mark', '.intro-sub', '.intro-match'], { opacity: 0, y: -24, filter: 'blur(10px)', duration: 0.9, ease: 'power2.in' }, 2.45)
      .to('.intro-skip', { opacity: 0, duration: 0.3 }, 2.45)
      .to(intro, { opacity: 0, duration: 0.9, ease: 'power1.inOut' }, 3.05)
      .add(() => sceneIn(), 3.15)
      .add(finish, 4.0);
  };

  const run3D = (mod) => {
    intro.classList.add('is-3d');
    scene3d = mod.createIntro($('.intro-stage'), byId('ember-oud'));
    const S = scene3d.state;
    const flash = $('.intro-flash');
    tl = gsap.timeline({ delay: Math.max(0, 2.35 - opening.time()) });
    tl.add(() => scene3d.strike(), 0)
      .fromTo(flash, { opacity: 0 }, { opacity: 0.5, duration: 0.04 }, 0)
      .to(flash, { opacity: 0, duration: 0.7, ease: 'power2.out' }, 0.05)
      .fromTo(S, { flame: 0 }, { flame: 1, duration: 0.6, ease: 'back.out(2.2)' }, 0)
      .to(S, { env: 0.24, dust: 1, duration: 2.6, ease: 'power2.out' }, 0.15)
      .to(S, { dolly: 1, duration: 5.4, ease: 'power2.inOut' }, 0)
      .to(S, { spin: 0.35, duration: 5.4, ease: 'power2.inOut' }, 0)
      .fromTo(S, { rimX: -6 }, { rimX: 6, duration: 2.4, ease: 'power1.inOut' }, 0.7)
      .to(S, { rim: 1, duration: 1.2, ease: 'sine.out' }, 0.7)
      .to(S, { rim: 0.12, duration: 1.2, ease: 'sine.in' }, 1.9)
      .fromTo('.intro-mark span', { opacity: 0, y: 70, filter: 'blur(20px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.5, stagger: 0.11, ease: 'power3.out' }, 1.0)
      .fromTo('.intro-mark', { letterSpacing: '0.42em' }, { letterSpacing: '0.12em', duration: 2.8, ease: 'power3.out' }, 1.0)
      .fromTo('.intro-sub', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1.0, ease: 'power2.out' }, 2.2)
      // exit: push into the glass and let the light flood the frame
      .to('.intro-skip', { opacity: 0, duration: 0.3 }, 3.7)
      .to('.intro-sub', { opacity: 0, y: -8, duration: 0.5 }, 3.7)
      .to('.intro-mark', { scale: 1.25, opacity: 0, filter: 'blur(14px)', duration: 1.1, ease: 'power2.in' }, 3.7)
      .to(S, { push: 1, duration: 1.4, ease: 'power3.in' }, 3.7)
      .to(S, { exposure: 5, duration: 1.4, ease: 'power2.in' }, 3.8)
      .to(flash, { opacity: 1, duration: 0.55, ease: 'power1.in' }, 4.6)
      .add(() => { scene3d.dispose(); scene3d = null; sceneIn(); }, 5.15)
      .to(intro, { opacity: 0, duration: 1.1, ease: 'power1.out' }, 5.15)
      .add(finish, 6.3);
  };

  if (CONFIG.intro === '3d' && want3D) {
    Promise.race([load3D, wait(3400).then(() => null)]).then((mod) => {
      if (done) return;
      mod ? run3D(mod) : run2D();
    });
  } else {
    run2D();
  }
}

/* ───────────────────────── Boot ───────────────────────── */
buildNiches();
splitHeadline();
buildBelt();
buildIndex();
syncCart({ bump: false });
beltLoop();
startMotes();
runIntro();

let rw = innerWidth;
addEventListener('resize', () => {
  if (Math.abs(innerWidth - rw) < 60) return;
  rw = innerWidth;
  buildBelt();
});
